// colors for maps
const UUCP_color = '#86a5e3';
const TCP_color = '#AAD58B';
const FIDO_color = '#e38686';
const region_color = '#BBB';
const null_color = '#d3d3d3';
const TU_color = '#96bbbb';
const FT_color = '#d3c87e';
const FU_color = '#b496b4';
const DNS_color = 'green';
const all_color = '#B2AAA6';
const ocean_color = '#eee';
const text_color = '#333';

mapboxgl.accessToken = 'pk.eyJ1IjoiaW5mb2dyYXBoaWNzIiwiYSI6ImNqaTR0eHhnODBjeTUzdmx0N3U2dWU5NW8ifQ.fVbTCmIrqILIzv5QGtVJ2Q';

var map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/light-v11',
    center: [16.5, 0],
    zoom: 2.75,
    minZoom: 2,
    maxZoom: 6,
    projection: 'naturalEarth', 
    maxBounds: [[-55, -45], [85, 47]],
    dragRotate: false
});

// disable interactions
map.scrollZoom.disable();
map.doubleClickZoom.disable();

// state tracking
var currentClickFeature = "";
var currentClickCountryCode = "";
var currentHoverFeature = "";
var selectedCountryId = null;

// checkboxes
var fido, uucp, tcp, dnssec;

// popup reference
var currentPopup = null;

// map setup
map.on('load', function() {
    
    // load data sources
    map.addSource('ocean', {
        type: 'geojson',
        data: 'data/ocean.geojson'
    });
    
    map.addSource('regions', {
        type: 'geojson',
        data: 'data/regions.geojson'
    });
    
    map.addSource('connectivity', {
        type: 'geojson',
        data: 'data/africaCountries.geojson'
    });
    
    // ocean layer
    map.addLayer({
        id: 'ocean-fill',
        type: 'fill',
        source: 'ocean',
        paint: {
            'fill-color': ocean_color,
            'fill-opacity': 1
        }
    });
    
    // regions layer
    map.addLayer({
        id: 'regions-fill',
        type: 'fill',
        source: 'regions',
        paint: {
            'fill-color': [
                'match',
                ['get', 'region'],
                'Africa', region_color,
                '#EEE'
            ],
            'fill-opacity': 0.3
        }
    });
    
    // connectivity fill
    map.addLayer({
        id: 'connectivity-fill',
        type: 'fill',
        source: 'connectivity',
        paint: {
            'fill-color': [
                'case',
                ['!=', ['get', 'tcp_ip'], null], TCP_color,
                null_color
            ],
            'fill-opacity': 1
        }
    });
    
    // borders
    map.addLayer({
        id: 'connectivity-outline',
        type: 'line',
        source: 'connectivity',
        paint: {
            'line-color': '#888',
            'line-width': 1.5,
            'line-opacity': 0.75
        }
    });
    
    // labels
    map.addLayer({
        id: 'connectivity-labels',
        type: 'symbol',
        source: 'connectivity',
        layout: {
            'text-field': ['get', 'aff_iso'],
            'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
            'text-size': 11
        },
        paint: {
            'text-color': '#222',
            'text-halo-color': '#fff',
            'text-halo-width': 1
        }
    });
    
    // selected country outline
    map.addLayer({
        id: 'connectivity-selected',
        type: 'line',
        source: 'connectivity',
        paint: {
            'line-color': '#000',
            'line-width': 3,
            'line-opacity': 0.9
        },
        filter: ['==', ['get', 'cartodb_id'], '']
    });
    
    // zoom controls
    map.addControl(new mapboxgl.NavigationControl(), 'top-left');
    
    // init ui
    initializeUI();
    
    // setup interactions
    setupInteractions();
    
    // load legend
    loadLegend();

    map.on('sourcedata', function(e) {
        if (e.sourceId === 'connectivity' && e.isSourceLoaded) {
            populateCountrySelect();
        }
    });
});

// init ui elements
function initializeUI() {
    // get checkboxes
    fido = document.getElementById('fido');
    uucp = document.getElementById('uucp');
    tcp = document.getElementById('tcp');
    dnssec = document.getElementById('DNS');
    
    // default tcp checked only
    if (fido) fido.checked = false;
    if (uucp) uucp.checked = false;
    if (tcp) tcp.checked = true;
    if (dnssec) dnssec.checked = false;
    setConnectivity();
    
    // show help
    document.getElementById('helpWindow-HowTo').style.display = "block";
}

// map interactions
function setupInteractions() {
    // country clicks
    map.on('click', 'connectivity-fill', function(e) {
        if (e.features.length > 0) {
            var feature = e.features[0];
            selectedCountryId = feature.properties.cartodb_id;
            
            // update outline
            map.setFilter('connectivity-selected', ['==', ['get', 'cartodb_id'], selectedCountryId]);
            
            populateInfoPanel(feature);
        }
    });
    
    // label clicks
    map.on('click', 'connectivity-labels', function(e) {
        if (e.features.length > 0) {
            populateInfoPanel(e.features[0]);
        }
    });
    
    // ocean click clears
    map.on('click', 'ocean-fill', function() {
        clearSelection();
    });
    
    // hover handlers
    map.on('mouseenter', 'connectivity-fill', function() {
        map.getCanvas().style.cursor = 'pointer';
    });
    
    map.on('mouseleave', 'connectivity-fill', function() {
        map.getCanvas().style.cursor = '';
        if (currentPopup) {
            currentPopup.remove();
            currentPopup = null;
        }
        currentHoverFeature = "";
    });
    
    // hover popup
    map.on('mousemove', 'connectivity-fill', function(e) {
        if (e.features.length > 0) {
            var feature = e.features[0];
            var country = feature.properties.country;
            
            // check if different country
            if (currentHoverFeature !== country) {
                currentHoverFeature = country;
                showHoverPopup(feature, e.lngLat);
            } else if (currentPopup) {
                // update position only
                currentPopup.setLngLat(e.lngLat);
            }
        }
    });
}

// show hover popup
function showHoverPopup(feature, lngLat) {
    var props = feature.properties;
    
    // remove old popup
    if (currentPopup) {
        currentPopup.remove();
    }
    
    var fido_str = props.fido || "N/A";
    var fido_style = fido.checked ? `style="background-color:${FIDO_color}"` : "";
    
    var uucp_str = props.uucp || "N/A";
    var uucp_style = uucp.checked ? `style="background-color:${UUCP_color}"` : "";
    
    var tcp_ip_str = props.tcp_ip || "N/A";
    var tcp_style = tcp.checked ? `style="background-color:${TCP_color}"` : "";
    
    var dns_sec_str = props.dnssec === "TRUE" ? "Enabled" : "Not enabled";
    var country_ISO = props.iso_a2.toUpperCase();
    
    var popupContent = `<h4>${props.country} <img width='20' src='https://nsrc.org/nsrc_images/flags/${country_ISO}.gif'></h4>`;
    popupContent += `<table class="hiddenOnMobile">
        <thead>
            <tr>
                <th>Connectivity Type</th>
                <th>Date</th>
            </tr>
        </thead>
        <tbody>
            <tr ${fido_style}>
                <td>FIDO</td>
                <td>${fido_str}</td>
            </tr>
            <tr ${uucp_style}>
                <td>UUCP</td>
                <td>${uucp_str}</td>
            </tr>
            <tr ${tcp_style}>
                <td>TCP/IP</td>
                <td>${tcp_ip_str}</td>
            </tr>
            <tr>
                <td>DNSSEC</td>
                <td>${dns_sec_str}</td>
            </tr>
        </tbody>
    </table>`;
    
    currentPopup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false
    })
    .setLngLat(lngLat)
    .setHTML(popupContent)
    .addTo(map);
}

// populate info panel
function populateInfoPanel(feature) {
    var props = feature.properties;
    currentClickFeature = props.country;
    currentClickCountryCode = props.iso_a2.toUpperCase();
    
    // update country name
    var infoPanel = document.getElementById('infoPanel');
    if (infoPanel) {
        infoPanel.innerHTML = "<a href='#' id='connectivityLink' target='_blank' title='Open NSRC connectivity page in a new tab'><img width='20' src='https://nsrc.org/nsrc_images/flags/" + currentClickCountryCode + ".gif'> <b>" + props.country + " (" + currentClickCountryCode + ")</b> <img src='img/NewWindowIcon.png' class='expandButton'></a><br>Connectivity timeline";
        // set the actual URL
        document.getElementById('connectivityLink').href = 'https://nsrc.org/db/lookup/country.php?ISO=' + currentClickCountryCode;
    }
    
    // update dates
    var fidoDate = document.getElementById('fidoDate');
    var uucpDate = document.getElementById('uucpDate');
    var tcpDate = document.getElementById('tcpDate');
    var firstDate = document.getElementById('firstDate');
    
    if (fidoDate) fidoDate.textContent = props.fido || 'N/A';
    if (uucpDate) uucpDate.textContent = props.uucp || 'N/A';
    if (tcpDate) tcpDate.textContent = props.tcp_ip || 'N/A';
    
    // update first email date if it exists
    var isoCode = props.iso_a2.toUpperCase();
    if (firstDate && typeof firstEmailData !== 'undefined' && firstEmailData[isoCode]) {
        var first = firstEmailData[isoCode].Date;
        var firstDateObj = new Date(first);
        first = firstDateObj.toLocaleDateString("sv-SE");
        firstDate.textContent = first;
        
        // show the first email row
        var emailTableRow = document.getElementById('emailTableRow');
        if (emailTableRow) emailTableRow.style.display = 'table-row';
    } else {
        if (firstDate) firstDate.textContent = '';
        var emailTableRow = document.getElementById('emailTableRow');
        if (emailTableRow) emailTableRow.style.display = 'none';
    }
    
    // email button visibility
    var emailButton = document.getElementById('tcpEmailButton');
    if (emailButton && props.tcp_ip && typeof pingData !== 'undefined' && pingData[isoCode]) {
        emailButton.style.display = 'inline';
        emailButton.classList.remove('is-hidden');
    } else if (emailButton) {
        emailButton.style.display = 'none';
        emailButton.classList.add('is-hidden');
    }
    
    // first email button visibility
    var firstEmailButton = document.getElementById('firstEmailButton');
    if (firstEmailButton && typeof firstEmailData !== 'undefined' && firstEmailData[isoCode]) {
        firstEmailButton.style.display = 'inline';
        firstEmailButton.classList.remove('is-hidden');
    } else if (firstEmailButton) {
        firstEmailButton.style.display = 'none';
        firstEmailButton.classList.add('is-hidden');
    }
    
    // show clear button
    var clearButton = document.getElementById('clearButton');
    if (clearButton) clearButton.style.display = 'inline-flex';
    
    // show colons
    var colons = document.getElementsByClassName('colon');
    for (var i = 0; i < colons.length; i++) {
        colons[i].style.display = 'inline';
    }
    
    // populate email panel
    setEmailPanel(isoCode);
}

// email transcript panel
function setEmailPanel(country_ISO) {
    if (typeof pingData === 'undefined' || !pingData[country_ISO]) {
        // no email message
        var noEmail = document.getElementById('noEmail');
        var emailInner = document.getElementById('emailInner');
        if (noEmail) {
            noEmail.innerHTML = "No connectivity email to display";
            noEmail.style.display = "block";
        }
        if (emailInner) emailInner.style.display = "none";
        
        // Hide buttons
        var expandBtn = document.getElementById('expandEmailButton');
        var linkBtn = document.getElementById('firstEmailLinkButton');
        if (expandBtn) expandBtn.style.display = "none";
        if (linkBtn) linkBtn.style.display = "none";
        return;
    }
    
    // show email content
    var noEmail = document.getElementById('noEmail');
    var emailInner = document.getElementById('emailInner');
    if (noEmail) noEmail.style.display = "none";
    if (emailInner) emailInner.style.display = "block";
    
    // update header
    var emailHeader = document.getElementById("emailDataHeader");
    if (emailHeader) emailHeader.innerHTML = "<b>First known TCP/IP ping</b>";
    
    // from field
    var emailFrom = '';
    if (pingData[country_ISO].From_code && emailContact[pingData[country_ISO].From_code]) {
        emailFrom = emailContact[pingData[country_ISO].From_code].Name;
        emailFrom += " &lt;" + emailContact[pingData[country_ISO].From_code].Email + "&gt;";
    }
    
    // to field
    var emailToList = '';
    if (pingData[country_ISO].To_code && pingData[country_ISO].To_code !== "") {
        var toCodeList = pingData[country_ISO].To_code.split(",");
        emailToList = toCodeList.map(function(code) {
            var contact = emailContact[code.trim()];
            return contact ? " " + contact.Name + " &lt;" + contact.Email + "&gt;" : '';
        }).filter(Boolean).join(", ");
    }
    
    // cc field
    var emailCCList = '';
    if (pingData[country_ISO].CC && pingData[country_ISO].CC !== "") {
        var ccCodeList = pingData[country_ISO].CC.split(",");
        emailCCList = ccCodeList.map(function(code) {
            var contact = emailContact[code.trim()];
            return contact ? " " + contact.Name + " &lt;" + contact.Email + "&gt;" : '';
        }).filter(Boolean).join(", ");
    }
    
    // email body
    var emailBody = (typeof tcpBodyData !== 'undefined' && tcpBodyData[country_ISO]) 
        ? tcpBodyData[country_ISO].text 
        : "Email body";
    
    // populate fields
    var firstEmailFrom = document.getElementById("firstEmailFrom");
    var firstEmailTo = document.getElementById("firstEmailTo");
    var firstEmailCC = document.getElementById("firstEmailCC");
    var firstEmailDate = document.getElementById("firstEmailDate");
    var firstEmailSubject = document.getElementById("firstEmailSubject");
    var firstEmailText = document.getElementById("firstEmailText");
    var firstEmailLink = document.getElementById('firstEmailLink');
    
    if (firstEmailFrom) firstEmailFrom.innerHTML = emailFrom;
    if (firstEmailTo) firstEmailTo.innerHTML = emailToList;
    if (firstEmailCC) firstEmailCC.innerHTML = emailCCList;
    if (firstEmailDate) firstEmailDate.innerHTML = pingData[country_ISO].Date || '';
    if (firstEmailSubject) firstEmailSubject.innerHTML = pingData[country_ISO].Subject || '';
    if (firstEmailText) firstEmailText.innerHTML = emailBody;
    if (firstEmailLink && pingData[country_ISO].URL) {
        firstEmailLink.href = 'https://nsrc.org/db/lookup/report.php?' + pingData[country_ISO].URL;
    }
    
    // set ModalEmail related spans 
    document.getElementById("ModalTitleInner").innerHTML = "Initial TCP/IP connectivity email from " + currentClickFeature;
    document.getElementById("ModalfirstEmailFrom").innerHTML = emailFrom;
    document.getElementById("ModalfirstEmailCC").innerHTML = emailCCList;
    document.getElementById("ModalfirstEmailTo").innerHTML = emailToList;
    document.getElementById("ModalfirstEmailDate").innerHTML = pingData[country_ISO].Date || '';
    document.getElementById("ModalfirstEmailSubject").innerHTML = pingData[country_ISO].Subject || '';
    document.getElementById("ModalfirstEmailText").innerHTML = emailBody;
    
    // show buttons
    var expandBtn = document.getElementById('expandEmailButton');
    var linkBtn = document.getElementById('firstEmailLinkButton');
    if (expandBtn) expandBtn.style.display = "inline";
    if (linkBtn) linkBtn.style.display = "inline";
}

function setFirstEmailPanel(country_ISO) {
    if (typeof firstEmailData === 'undefined' || !firstEmailData[country_ISO]) {
        // no email message
        var noEmail = document.getElementById('noEmail');
        var emailInner = document.getElementById('emailInner');
        if (noEmail) {
            noEmail.innerHTML = "No first email data to display";
            noEmail.style.display = "block";
        }
        if (emailInner) emailInner.style.display = "none";
        
        // Hide buttons
        var expandBtn = document.getElementById('expandEmailButton');
        var linkBtn = document.getElementById('firstEmailLinkButton');
        if (expandBtn) expandBtn.style.display = "none";
        if (linkBtn) linkBtn.style.display = "none";
        return;
    }
    
    // show email content
    var noEmail = document.getElementById('noEmail');
    var emailInner = document.getElementById('emailInner');
    if (noEmail) noEmail.style.display = "none";
    if (emailInner) emailInner.style.display = "block";
    
    // update header
    var emailHeader = document.getElementById("emailDataHeader");
    if (emailHeader) emailHeader.innerHTML = "<b>First known message</b>";
    
    // from field
    var emailFrom = '';
    if (firstEmailData[country_ISO].From_code && emailContact[firstEmailData[country_ISO].From_code]) {
        emailFrom = emailContact[firstEmailData[country_ISO].From_code].Name;
        emailFrom += " &lt;" + emailContact[firstEmailData[country_ISO].From_code].Email + "&gt;";
    }
    
    // to field
    var emailToList = '';
    if (firstEmailData[country_ISO].To_code && firstEmailData[country_ISO].To_code !== "") {
        var toCodeList = firstEmailData[country_ISO].To_code.split(",");
        emailToList = toCodeList.map(function(code) {
            var contact = emailContact[code.trim()];
            return contact ? " " + contact.Name + " &lt;" + contact.Email + "&gt;" : '';
        }).filter(Boolean).join(", ");
    }
    
    // cc field
    var emailCCList = '';
    if (firstEmailData[country_ISO].CC && firstEmailData[country_ISO].CC !== "") {
        var ccCodeList = firstEmailData[country_ISO].CC.split(",");
        emailCCList = ccCodeList.map(function(code) {
            var contact = emailContact[code.trim()];
            return contact ? " " + contact.Name + " &lt;" + contact.Email + "&gt;" : '';
        }).filter(Boolean).join(", ");
    }
    
    // email body - use emailBodyData with firstEmailData source
    var emailBody = (typeof emailBodyData !== 'undefined' && emailBodyData[country_ISO]) 
        ? emailBodyData[country_ISO].text 
        : "Email body not available";
    
    // populate fields
    var firstEmailFrom = document.getElementById("firstEmailFrom");
    var firstEmailTo = document.getElementById("firstEmailTo");
    var firstEmailCC = document.getElementById("firstEmailCC");
    var firstEmailDate = document.getElementById("firstEmailDate");
    var firstEmailSubject = document.getElementById("firstEmailSubject");
    var firstEmailText = document.getElementById("firstEmailText");
    var firstEmailLink = document.getElementById('firstEmailLink');
    
    if (firstEmailFrom) firstEmailFrom.innerHTML = emailFrom;
    if (firstEmailTo) firstEmailTo.innerHTML = emailToList;
    if (firstEmailCC) firstEmailCC.innerHTML = emailCCList;
    if (firstEmailDate) firstEmailDate.innerHTML = firstEmailData[country_ISO].Date || '';
    if (firstEmailSubject) firstEmailSubject.innerHTML = firstEmailData[country_ISO].Subject || '';
    if (firstEmailText) firstEmailText.innerHTML = emailBody;
    if (firstEmailLink && firstEmailData[country_ISO].URL) {
        firstEmailLink.href = 'https://nsrc.org/db/lookup/report.php?' + firstEmailData[country_ISO].URL;
    }
    
    // set ModalEmail related spans
    document.getElementById("ModalTitleInner").innerHTML = "First known message from " + currentClickFeature;
    document.getElementById("ModalfirstEmailFrom").innerHTML = emailFrom;
    document.getElementById("ModalfirstEmailCC").innerHTML = emailCCList;
    document.getElementById("ModalfirstEmailTo").innerHTML = emailToList;
    document.getElementById("ModalfirstEmailDate").innerHTML = firstEmailData[country_ISO].Date || '';
    document.getElementById("ModalfirstEmailSubject").innerHTML = firstEmailData[country_ISO].Subject || '';
    document.getElementById("ModalfirstEmailText").innerHTML = emailBody;
    
    // show buttons
    var expandBtn = document.getElementById('expandEmailButton');
    var linkBtn = document.getElementById('firstEmailLinkButton');
    if (expandBtn) expandBtn.style.display = "inline";
    if (linkBtn) linkBtn.style.display = "inline";
}

// clear selection
function clearSelection() {
    currentClickFeature = "";
    currentClickCountryCode = "";
    selectedCountryId = null;
    
    // clear outline
    map.setFilter('connectivity-selected', ['==', ['get', 'cartodb_id'], '']);
    
    document.getElementById('infoPanel').innerHTML = '<br><br>';
    document.getElementById('fidoDate').textContent = '';
    document.getElementById('uucpDate').textContent = '';
    document.getElementById('tcpDate').textContent = '';
    
    // reset dnssec label styles
    var dnsValueT = document.getElementById('dnsValueT');
    if (dnsValueT) dnsValueT.classList.remove('dns-enabled-active');
    
    document.getElementById('tcpEmailButton').style.display = 'none';
    document.getElementById('tcpEmailButton').classList.add('is-hidden');
    document.getElementById('firstEmailButton').style.display = 'none';
    document.getElementById('firstEmailButton').classList.add('is-hidden');
    document.getElementById('clearButton').style.display = 'none';
    
    
    // reset email panel
    var noEmail = document.getElementById('noEmail');
    var emailInner = document.getElementById('emailInner');
    if (noEmail) {
        noEmail.innerHTML = 'Click country for email and connectivity timeline';
        noEmail.style.display = "block";
    }
    if (emailInner) emailInner.style.display = "none";
    
    // hide buttons
    var expandBtn = document.getElementById('expandEmailButton');
    var linkBtn = document.getElementById('firstEmailLinkButton');
    if (expandBtn) expandBtn.style.display = "none";
    if (linkBtn) linkBtn.style.display = "none";
    
    var colons = document.getElementsByClassName('colon');
    for (var i = 0; i < colons.length; i++) {
        colons[i].style.display = 'none';
    }
}

// update connectivity colors
function setConnectivity() {
    var fidoChecked = fido.checked;
    var uucpChecked = uucp.checked;
    var tcpChecked = tcp.checked;
    
    // build color expression
    var colorExpression;
    
    if (fidoChecked && uucpChecked && tcpChecked) {
        // all three checked
        colorExpression = [
            'case',
            ['all', ['!=', ['get', 'fido'], null], ['!=', ['get', 'uucp'], null], ['!=', ['get', 'tcp_ip'], null]], all_color,
            ['all', ['!=', ['get', 'fido'], null], ['!=', ['get', 'tcp_ip'], null]], FT_color,
            ['all', ['!=', ['get', 'fido'], null], ['!=', ['get', 'uucp'], null]], FU_color,
            ['all', ['!=', ['get', 'uucp'], null], ['!=', ['get', 'tcp_ip'], null]], TU_color,
            ['!=', ['get', 'fido'], null], FIDO_color,
            ['!=', ['get', 'uucp'], null], UUCP_color,
            ['!=', ['get', 'tcp_ip'], null], TCP_color,
            null_color
        ];
    } else if (fidoChecked && uucpChecked) {
        colorExpression = [
            'case',
            ['all', ['!=', ['get', 'fido'], null], ['!=', ['get', 'uucp'], null]], FU_color,
            ['!=', ['get', 'fido'], null], FIDO_color,
            ['!=', ['get', 'uucp'], null], UUCP_color,
            null_color
        ];
    } else if (fidoChecked && tcpChecked) {
        colorExpression = [
            'case',
            ['all', ['!=', ['get', 'fido'], null], ['!=', ['get', 'tcp_ip'], null]], FT_color,
            ['!=', ['get', 'fido'], null], FIDO_color,
            ['!=', ['get', 'tcp_ip'], null], TCP_color,
            null_color
        ];
    } else if (uucpChecked && tcpChecked) {
        colorExpression = [
            'case',
            ['all', ['!=', ['get', 'uucp'], null], ['!=', ['get', 'tcp_ip'], null]], TU_color,
            ['!=', ['get', 'uucp'], null], UUCP_color,
            ['!=', ['get', 'tcp_ip'], null], TCP_color,
            null_color
        ];
    } else if (fidoChecked) {
        colorExpression = [
            'case',
            ['!=', ['get', 'fido'], null], FIDO_color,
            null_color
        ];
    } else if (uucpChecked) {
        colorExpression = [
            'case',
            ['!=', ['get', 'uucp'], null], UUCP_color,
            null_color
        ];
    } else if (tcpChecked) {
        colorExpression = [
            'case',
            ['!=', ['get', 'tcp_ip'], null], TCP_color,
            null_color
        ];
    } else {
        // nothing checked
        colorExpression = null_color;
    }
    
    map.setPaintProperty('connectivity-fill', 'fill-color', colorExpression);
    
    // update legend
    updateLegendColors();
}

// load svg legend
function loadLegend() {
    d3.text("img/legend-02.svg", function(error, externalSVGText) {
        if (error) return;
        
        document.getElementById('legendImage').innerHTML = externalSVGText;
        
        // init colors
        updateLegendColors();
    });
}

// update legend colors
function updateLegendColors() {
    var fidoChecked = fido && fido.checked;
    var uucpChecked = uucp && uucp.checked;
    var tcpChecked = tcp && tcp.checked;
    var checkedCount = (fidoChecked ? 1 : 0) + (uucpChecked ? 1 : 0) + (tcpChecked ? 1 : 0);
    
    d3.select("#ALL-text").style("fill", text_color);
    d3.select("#FIDO-text").style("fill", FIDO_color);
    d3.select("#UUCP-text").style("fill", UUCP_color);
    d3.select("#TCP-text").style("fill", TCP_color);
    d3.select("#TU-text").style("fill", TU_color);
    d3.select("#FU-text").style("fill", FU_color);
    d3.select("#FT-text").style("fill", FT_color);
    
    d3.select("#FIDO-area").style("fill", fidoChecked ? FIDO_color : "transparent");
    d3.select("#UUCP-area").style("fill", uucpChecked ? UUCP_color : "transparent");
    d3.select("#TCP-area").style("fill", tcpChecked ? TCP_color : "transparent");
    
    d3.select("#FU-area").style("fill", fidoChecked && uucpChecked ? FU_color : "transparent");
    d3.select("#FT-area").style("fill", fidoChecked && tcpChecked ? FT_color : "transparent");
    d3.select("#TU-area").style("fill", uucpChecked && tcpChecked ? TU_color : "transparent");
    d3.select("#ALL-area").style("fill", checkedCount === 3 ? all_color : "transparent");
}

// show email modal
function showEmailModal(isoCode) {
    document.getElementById('EmailModal').style.display = 'block';
}

// toggle dnssec labels
function setDNSSec() {
    var isDNSSECChecked = document.getElementById("DNS").checked;
    var dnsValueT = document.getElementById('dnsValueT');
    
    if (isDNSSECChecked) {
        // green for dnssec enabled
        map.setPaintProperty('connectivity-labels', 'text-color', [
            'match',
            ['get', 'dnssec'],
            'TRUE', '#FFF',
            '#222'
        ]);
        map.setPaintProperty('connectivity-labels', 'text-halo-color', [
            'match',
            ['get', 'dnssec'],
            'TRUE', '#128274',
            '#fff'
        ]);
        map.setPaintProperty('connectivity-labels', 'text-halo-width', [
            'match',
            ['get', 'dnssec'],
            'TRUE', 1.5,
            1
        ]);
        
        if (dnsValueT) dnsValueT.classList.add('dns-enabled-active');
    } else {
        // reset to default
        map.setPaintProperty('connectivity-labels', 'text-color', '#222');
        map.setPaintProperty('connectivity-labels', 'text-halo-color', '#fff');
        map.setPaintProperty('connectivity-labels', 'text-halo-width', 1);
        if (dnsValueT) dnsValueT.classList.remove('dns-enabled-active');
    }
}

// second button toggle
function secondButtonToggle() {
    updateLegendColors();
}

function populateCountrySelect() {
    const countrySelect = document.getElementById('countrySelect');
    const features = map.querySourceFeatures('connectivity');

    const countries = [];
    features.forEach(feature => {
        const country = feature.properties.country;
        if (country && !countries.includes(country)) {
            countries.push(country);
        }
    });

    countries.sort();

    countries.forEach(country => {
        const option = document.createElement('option');
        option.value = country;
        option.textContent = country;
        countrySelect.appendChild(option);
    });
}

// handle country selector dropdown
function selectorInfo() {
    const countrySelect = document.getElementById('countrySelect');
    const selectedCountry = countrySelect.value;
    
    if (!selectedCountry) return;
    
    // find the feature for this country
    const features = map.querySourceFeatures('connectivity');
    const feature = features.find(f => f.properties.country === selectedCountry);
    
    if (feature) {
        selectedCountryId = feature.properties.cartodb_id;
        
        // update outline
        map.setFilter('connectivity-selected', ['==', ['get', 'cartodb_id'], selectedCountryId]);
        
        populateInfoPanel(feature);
    }
}

function emailButtonClicked() {
    if (currentClickCountryCode) {
        setEmailPanel(currentClickCountryCode);
    }
}

function firstEmailButtonClicked() {
    if (currentClickCountryCode) {
        setFirstEmailPanel(currentClickCountryCode);
    }
}