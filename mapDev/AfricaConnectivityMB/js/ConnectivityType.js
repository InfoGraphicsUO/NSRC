// colors for maps
const UUCP_color = '#86a5e3'
const TCP_color = '#AAD58B'
const FIDO_color = '#e38686'
const region_color = '#BBB'
const null_color = '#d3d3d3'
const TU_color = '#96bbbb';
const FT_color = '#d3c87e';
const FU_color = '#b496b4';
const DNS_color = 'green';
const all_color = '#B2AAA6'
const ocean_color = '#eee'
const text_color = '#333'
//const underseaConnectivity_color = '#98328c';
//const newCable_color = '#e4b45e'

mapboxgl.accessToken = "pk.eyJ1IjoiaW5mb2dyYXBoaWNzIiwiYSI6ImNqaTR0eHhnODBjeTUzdmx0N3U2dWU5NW8ifQ.fVbTCmIrqILIzv5QGtVJ2Q"
var styleLink = 'mapbox://styles/infographics/cm7xzaysh001a01sjh46m1xfs'

var map = new mapboxgl.Map({
    container: 'map',
    style: styleLink,
    center: [18.341, -0.812], 
	attributionControl: false,
    zoom: 2.5, // starting zoom (globals set earlier)
    minZoom: 1.5,
	preserveDrawingBuffer: true
});

map.addControl(new mapboxgl.AttributionControl({
    customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '            
}));
map.addControl(new mapboxgl.NavigationControl({
    showCompass: false
}), 'top-right')


// Hover/click functions
var currentClickFeature = "";
var currentClickCountryCode = ""

// labelLayer.on('featureClicked', function(featureEvent) {
//     populateinfoPanel(featureEvent);
//     // console.log('label layer clicked')
// });

// connectivityLayer.on('featureClicked', function(featureEvent) {
//     populateinfoPanel(featureEvent);
//     currentHoverFeature = "";
//     // console.log('connectivity layer clicked')
// });

var currentHoverFeature = "";

const popup = new mapboxgl.Popup({
    closeButton: false,
    closeOnClick: false
});

var currentLngLat

map.on('mousemove', (e) => {
    const lngLat = e.lngLat.wrap();
    currentLngLat = lngLat
});

map.on('load', () => {
    console.log('Map layers', map.getStyle().layers)
    console.log('setConnectivity() on load')
    setConnectivity()
})

// for the hover popup on countries
map.on('mousemove', 'Country Fills', (data) => {
    // document.getElementById('map').style.cursor = 'pointer !important'
    $(".mapboxgl-canvas-container.mapboxgl-interactive").css('cursor', 'pointer')
    // console.log(data)
    // console.log(currentLngLat)
    var iso_a2 = data.features[0].properties.ISO_A2

    try{
        var selection = selectorData[iso_a2]
        var countryStr = selection.country
        var fidoStr = selection.fido
        var fido_hover_style = (fido.checked ?  'style="background-color:'+FIDO_color +'"' :"");
        var uucpStr = selection.uucp
        var uucp_hover_style = (uucp.checked ? 'style="background-color:'+UUCP_color +'"':"");
        var tcpStr = selection.tcp_ip
        var tcp_hover_style = (tcp.checked ? 'style="background-color:'+TCP_color +'"':"");
        var dnssecStr = selection.dnssec
        if(dnssecStr === "TRUE"){
            dnssecStr = "Enabled"
        } else if(dnssecStr === "FALSE"){
            dnssecStr = "Not enabled"
        }

        // set popup data here
        var popupContent = "<h4>"+countryStr+" <img width='20' src='https://nsrc.org/nsrc_images/flags/"+iso_a2+".gif'></h4>"
        popupContent +=
        `
        <table class="hiddenOnMobile">
        <thead>
            <tr>
            <th colspan="2" style="text-align: center;"><span id="infoPanel"></span></th>
            </tr>
        </thead>
        <tbody>
            <tr>
            <td><label>FIDO:<span class="colon" style="display: none">:</span> </label></td>
                <td style="text-align: center; "><span id="fidoDate"`+fido_hover_style+`>`+fidoStr+`</span></td>
            </tr>
            <tr>
            <td><label>UUCP:<span class="colon" style="display: none">:</span></label></td>
            <td><span id="uucpDate"`+uucp_hover_style+`>`+uucpStr+`</span></td>
            </tr>
            <tr>
            <td><label>TCP/IP:<span class="colon" style="display: none">:</span> </label></td>
            <td><span id="tcpDate"`+tcp_hover_style+`>`+tcpStr+`</span></td>
            </tr>  
            <tr>
            <td><label>DNSSEC:</label></td>
            <td>`+dnssecStr+`</td>
            </tr>
        </tbody>
        </table>
        `
        popupContent += "<br><span class='hiddenOnMobile'>Click to display first TCP/IP connectivity email<br> and set connectivity timeline in panel</span>";

        // set popup location here
        popup.setLngLat(currentLngLat).setHTML(popupContent).addTo(map);
    } catch(error) {
        console.log('No data found for:', iso_a2)
    }

})

map.on('mouseleave', 'Country Fills', (data) => {
    popup.remove()
    $(".mapboxgl-canvas-container.mapboxgl-interactive").css('cursor', 'default')
})

// for filling info panel
map.on('click', 'Country Fills', (data) => {
    console.log('clicked', data.features[0])
    var iso_a2 = data.features[0].properties.ISO_A2
    populateinfoPanel(iso_a2)
})


// Island Polygon handlers for larger hover areas
map.on('mousemove', 'Island Polygons', (data) => {
    // document.getElementById('map').style.cursor = 'pointer !important'
    $(".mapboxgl-canvas-container.mapboxgl-interactive").css('cursor', 'pointer')
    // console.log(data)
    // console.log(currentLngLat)
    var iso_a2 = data.features[0].properties.ISO_A2

    try{
        var selection = selectorData[iso_a2]
        var countryStr = selection.country
        var fidoStr = selection.fido
        var fido_hover_style = (fido.checked ?  'style="background-color:'+FIDO_color +'"' :"");
        var uucpStr = selection.uucp
        var uucp_hover_style = (uucp.checked ? 'style="background-color:'+UUCP_color +'"':"");
        var tcpStr = selection.tcp_ip
        var tcp_hover_style = (tcp.checked ? 'style="background-color:'+TCP_color +'"':"");
        var dnssecStr = selection.dnssec
        if(dnssecStr === "TRUE"){
            dnssecStr = "Enabled"
        } else if(dnssecStr === "FALSE"){
            dnssecStr = "Not enabled"
        }

        // set popup data here
        var popupContent = "<h4>"+countryStr+" <img width='20' src='https://nsrc.org/nsrc_images/flags/"+iso_a2+".gif'></h4>"
        popupContent +=
        `
        <table class="hiddenOnMobile">
        <thead>
            <tr>
            <th colspan="2" style="text-align: center;"><span id="infoPanel"></span></th>
            </tr>
        </thead>
        <tbody>
            <tr>
            <td><label>FIDO:<span class="colon" style="display: none">:</span> </label></td>
                <td style="text-align: center; "><span id="fidoDate"`+fido_hover_style+`>`+fidoStr+`</span></td>
            </tr>
            <tr>
            <td><label>UUCP:<span class="colon" style="display: none">:</span></label></td>
            <td><span id="uucpDate"`+uucp_hover_style+`>`+uucpStr+`</span></td>
            </tr>
            <tr>
            <td><label>TCP/IP:<span class="colon" style="display: none">:</span> </label></td>
            <td><span id="tcpDate"`+tcp_hover_style+`>`+tcpStr+`</span></td>
            </tr>  
            <tr>
            <td><label>DNSSEC:</label></td>
            <td>`+dnssecStr+`</td>
            </tr>
        </tbody>
        </table>
        `
        popupContent += "<br><span class='hiddenOnMobile'>Click to display first TCP/IP connectivity email<br> and set connectivity timeline in panel</span>";

        // set popup location here
        popup.setLngLat(currentLngLat).setHTML(popupContent).addTo(map);
    } catch(error) {
        console.log('No data found for:', iso_a2)
    }

})
map.on('mouseleave', 'Island Polygons', (data) => {
    popup.remove()
    $(".mapboxgl-canvas-container.mapboxgl-interactive").css('cursor', 'default')
})
map.on('click', 'Island Polygons', (data) => {
    console.log('clicked', data.features[0])
    var iso_a2 = data.features[0].properties.ISO_A2
    populateinfoPanel(iso_a2)
})

map.on('click', 'water', (e) => {
    const features = map.queryRenderedFeatures(e.point, { layers: ['Island Polygons'] });
    // Only clear if we didn't click on a polygon
    if (features.length === 0) {
        console.log('clicked water, reset');
        clearSelection();
    }
})

map.on('click', 'Worldwide Region Fill', (data) => {
    console.log('clicked other land, reset')
    clearSelection()
})


// Set help window to open on load
document.getElementById('helpWindow-HowTo').style.display = "block"


// ** INSERT LEGEND CHART SVG ** //
d3.text("https://pages.uoregon.edu/infographics/dev/NSRC/AfricaConnectivity/img/legend-02.svg", function(error, externalSVGText) {
         if (error) {console.log(error); return;}

        document.getElementById('legendImage').innerHTML=externalSVGText;
    
        // inital state with only TCP checked
        d3.select("#FIDO-text").style("fill", FIDO_color);
        d3.select("#UUCP-text").style("fill", UUCP_color);
        d3.select("#TCP-text").style("fill", TCP_color);
        d3.select("#TU-text").style("fill", TU_color);
        d3.select("#FU-text").style("fill", FU_color);
        d3.select("#FT-text").style("fill", FT_color);
        d3.select("#ALL-text").style("fill", text_color);
        d3.select("#FIDO-area").style("fill", "transparent");
        d3.select("#UUCP-area").style("fill", "transparent");
        d3.select("#TCP-area").style("fill", TCP_color); 
        d3.select("#TU-area").style("fill", "transparent");
        d3.select("#FU-area").style("fill", "transparent");
        d3.select("#FT-area").style("fill", "transparent");
        d3.select("#ALL-area").style("fill", "transparent");
        


        d3.selectAll("[id*='text']").each(function(d) {
          this.classList.add("interactive");
          this.classList.add("open-sans");
        });
        d3.selectAll("[id*='area']").each(function(d) {
          this.classList.add("interactive");
        });

        // change mouse for SVG elements with the class "interactive"
         d3.selectAll(".interactive").on({
          "mouseover": function(d) {
            d3.select(this).style("cursor", "pointer"); 
          },
          "mouseout": function(d) {
            d3.select(this).style("cursor", "default"); 
          }
        });
        setClickFunctions();
});


/***   FUNCTIONS  ***/

function clearEmailPanel(){
    console.log('clearEmailPanel()')

    // reset email buttons
    $('#noEmail').css('display', "block");
    $('#emailInner').css('display', "none");
    
    // clear email related spans 
    document.getElementById('noEmail').innerHTML = 'Click country for email and connectivity info';
    document.getElementById("firstEmailFrom").innerHTML = "";
    document.getElementById("firstEmailTo").innerHTML = "";
    document.getElementById("firstEmailCC").innerHTML = "";
    document.getElementById("firstEmailDate").innerHTML ="";
    document.getElementById("firstEmailSubject").innerHTML ="";
    document.getElementById("firstEmailText").innerHTML = "";

    // clear ModalEmail related spans 
    document.getElementById("ModalTitleInner").innerHTML = "No connectivity email to display";
    document.getElementById("ModalfirstEmailFrom").innerHTML = "";
    document.getElementById("ModalfirstEmailCC").innerHTML = "";
    document.getElementById("ModalfirstEmailTo").innerHTML = "";
    document.getElementById("ModalfirstEmailDate").innerHTML = "";
    document.getElementById("ModalfirstEmailSubject").innerHTML = "";
    document.getElementById("ModalfirstEmailText").innerHTML = "";

    // clear email data header
    document.getElementById("emailDataHeader").innerHTML = "First connection transcripts:";

    // clear email icons
    document.getElementById("firstEmailButton").style.display = "none"
    document.getElementById("tcpEmailButton").style.display = "none"

    // clear hidden html code
    document.getElementById("countryCode").innerHTML = ""

    // clear both selection buttons
    // document.getElementById("clearButton").style.display = "none"
    // document.getElementById("clearButton2").style.display = "none"

}
    
function clearSelection(){
    console.log('clearSelection')
   // clear context buttons
   document.getElementById('clearButton').classList.add("none")
   document.getElementById('clearButton2').classList.add("none")
   document.getElementById('clearButton').classList.add("show")
   document.getElementById('clearButton2').classList.add("show")
   document.getElementById('firstEmailLinkButton').style.display='none';
   document.getElementById('expandEmailButton').style.display='none';
    
    // reset click feature
    currentClickFeature = "";
    currentClickCountryCode = "";
    
    // reset map border colors
    // var styleString = 
    //     `#layer::outline {
    //         line-width: 1.5;
    //         line-color: #888;
    //         line-opacity: 0.75;
    //     }`;
    // borderStyle.setContent(styleString);

    map.setPaintProperty('Country Borders', 'line-color', 'rgb(153, 153, 153)')
    map.setPaintProperty('Country Borders', 'line-width', 1)
    
    // reset Country details 
    document.getElementById("infoPanel").innerHTML = "<br><br>"
    $('.colon').css('display', "none");  
    $('#emailTableRow').css('display', "none");

    $('#fidoDate').css('background-color', "transparent");
    $('#fidoDate').css('padding', '0px');
    $('#tcpDate').css('background-color', "transparent");
    $('#tcpDate').css('padding', '0px');
    $('#uucpDate').css('background-color', "transparent");
    $('#uucpDate').css('padding', '0px');
    
    document.getElementById("fidoDate").innerHTML = "";
    document.getElementById("uucpDate").innerHTML = "";
    document.getElementById("tcpDate").innerHTML = "";
    document.getElementById("firstDate").innerHTML = "";
                
    // remove circle from DNS value
    document.getElementById("dnsValueT").style.border = "none";
    document.getElementById("dnsValueF").style.border = "none";

    clearEmailPanel()

    // clear both selection buttons
    document.getElementById("clearButton").style.display = "none"
    document.getElementById("clearButton2").style.display = "none"

    // clear selector panel
    selectPanel.selectedIndex = 0

}

// Trigger function by clicking on a country
function populateinfoPanel(isoData){
    console.log('populateinfoPanel()')
    // only set if entering a new country 
        // // display correct "clear selection button"
        // document.getElementById('clearButton').classList.add("show")
        // document.getElementById('clearButton2').classList.add("show") // for mobile
        // document.getElementById('clearButton').classList.add("none")
        // document.getElementById('clearButton2').classList.add("none") // for mobile
    try{
        var selection = selectorData[isoData]
        console.log(selection)

        // selection properties (selection.country == "Algeria")
        // "DZ": {
        //     "country": "Algeria",
        //     "dns_name": ".dz",
        //     "dnssec": "TRUE",
        //     "iso_a2": "DZ",
        //     "fido": "N/A",
        //     "uucp": "1992-10-29",
        //     "tcp_ip": "1994-10-24"
        // }
        map.setPaintProperty('Country Borders', 'line-color', [
            'case',
            ['!=', ['index-of', isoData, ['get', 'ISO_A2']], -1],
            'rgb(0, 0, 0)',
            'rgb(153, 153, 153)'
        ]);
        map.setPaintProperty('Country Borders', 'line-width', [
            'case',
            ['!=', ['index-of', isoData, ['get', 'ISO_A2']], -1],
            2,
            1
        ]);

        
        if($(window).width()>= 851){
            document.getElementById("clearButton").style.display = "inline"
            document.getElementById("clearButton2").style.display = "none"
        } else if($(window).width() <= 850){
            document.getElementById("clearButton2").style.display = "inline"
            document.getElementById("clearButton").style.display = "none"
        }
                   
           
        // map.closePopup(popup); 

        currentClickFeature = selection.country; // get map data
        currentClickCountryCode = selection.iso_a2; // get map data

        
        // Set connectivity date values from map data
        var fido = (selection.fido == null ? "N/A" : selection.fido);
        var uucp = (selection.uucp == null ? "N/A" : selection.uucp);
        var tcp_ip = (selection.tcp_ip == null ? "N/A" : selection.tcp_ip);
        // testing for first email date from email JSON data
        var first = "TBD"
        var tcp_ip = (selection.tcp_ip == null ? "N/A" : selection.tcp_ip);

        // console.log(fido, uucp, tcp_ip)
        // Check there is data for this coutnry, if so, check for an email string
        //"first" is currently a long string that needs to be formatted:
        if (firstEmailData[selection.iso_a2] != undefined){
            first = firstEmailData[selection.iso_a2].Date;
//            console.log(first);
            var firstDateObj = new Date(first);
//            console.log(firstDateObj);
            first = firstDateObj.toLocaleDateString("sv-SE")
        }


        var dns_sec = (selection.dnssec);
        var country_ISO = selection.iso_a2.toUpperCase();
          
        $('.colon').css('display', "inline");
        $('#emailTableRow').css('display', "table-row");
        
        // set Country heading   
        document.getElementById("infoPanel").innerHTML = "Connectivity timeline<br><a href='#' id='connectivityLink' target='_blank' title='Open NSRC connectivity page in a new tab'><img width='20' src='https://nsrc.org/nsrc_images/flags/" + country_ISO + ".gif'> <b>"+selection.country + " ("+country_ISO+")</b> <img src='img/NewWindowIcon.png' class='expandButton'></a>"
        
        // set Country details  
        if (document.getElementById("fido").checked) {
            $('#fidoDate').css('color', "white");
            $('#fidoDate').css('background-color', FIDO_color);
            $('#fidoDate').css('text-align', 'center');
            $('#fidoDate').css('padding', '0px 5px');
        } else {
            $('#fidoDate').css('color', "#5d6468");
            $('#fidoDate').css('background-color', "transparent");
            $('#fidoDate').css('padding', '0px 5px');
        }
        
        if (document.getElementById("tcp").checked) {
            $('#tcpDate').css('color', "white");
            $('#tcpDate').css('background-color', TCP_color);
            $('#tcpDate').css('padding', '0px 5px');
        } else {
            $('#tcpDate').css('color', "#5d6468");
            $('#tcpDate').css('background-color', "transparent");
            $('#tcpDate').css('padding', '0px 5px');
        }

        if (document.getElementById("uucp").checked) {
            $('#uucpDate').css('color', "white");
            $('#uucpDate').css('background-color', UUCP_color);
            $('#uucpDate').css('padding', '0px 5px');
        } else {
            $('#uucpDate').css('color', "#5d6468");
            $('#uucpDate').css('background-color', "transparent");
            $('#uucpDate').css('padding', '0px 5px');
        }   
        
        
        document.getElementById("connectivityLink").href = 'https://nsrc.org/db/lookup/country.php?ISO=' + country_ISO
        document.getElementById("fidoDate").innerHTML = fido ;
        document.getElementById("uucpDate").innerHTML =  uucp;
        document.getElementById("tcpDate").innerHTML = tcp_ip;
        
        // add first email date
        document.getElementById("firstDate").innerHTML = first;
        

        // put circle around DNS value
        if (dns_sec == "TRUE"){
            document.getElementById("dnsValueF").style.border = "none";
            document.getElementById("dnsValueT").style.border = "medium solid #000";
        } else{
            document.getElementById("dnsValueT").style.border = "none";
            document.getElementById("dnsValueF").style.border = "medium solid #000";
        }


        // set first email data if it exists
        clearEmailPanel();
        setEmailPanel(country_ISO);
        //updateEmailHeaderText("Email: First TCP/IP ping");
        // set email icons if data exists
        buttonToggle(country_ISO);

        // console.log("Table elements after sorting:");
        // console.log(document.getElementById('fido').closest('tbody'))
      
        // email button functionality
        document.getElementById('tcpEmailButton').addEventListener('click', function() {
            setEmailPanel(country_ISO);
            updateEmailHeaderText("First known TCP/IP ping");
        });

        document.getElementById('firstEmailButton').addEventListener('click', function() {
            setFirstEmailPanel(country_ISO);
            updateEmailHeaderText("First known message");
        });

        // Hidden html element of country code
        document.getElementById("countryCode").innerHTML = country_ISO
        document.getElementById("countryCode").style.display = "none"
    } catch (error){
        console.log('big time error down here')
        clearEmailPanel()
        clearSelection()
        document.getElementById("firstEmailFrom").innerHTML = "";
        document.getElementById("firstEmailTo").innerHTML = "";
        document.getElementById("firstEmailCC").innerHTML = "";
        document.getElementById("firstEmailDate").innerHTML ="";
        document.getElementById("firstEmailSubject").innerHTML ="";
        document.getElementById("firstEmailText").innerHTML = "";
        
        //hide inner email 
        document.getElementById('noEmail').innerHTML = "No connectivity email to display";
        $('#noEmail').css('display', "block");
        $('#emailInner').css('display', "none");

    }
    // Once the infoPanel is populated, sort the rows
    sortTableByDate()
}

// Function to toggle email icon display
function buttonToggle(country_ISO){
        console.log('buttonToggle()')
        var firstIcon = document.getElementById("firstEmailButton");
        var tcpIcon = document.getElementById("tcpEmailButton");
        const fidoCheckbox = document.getElementById('fido');
        const uucpCheckbox = document.getElementById('uucp');
        const tcpCheckbox = document.getElementById('tcp');
        var emailPanel = document.getElementById("firstEmailText")
        // console.log("(first toggle) emailPanel =", emailPanel.innerHTML)
        console.log("(first toggle) "+country_ISO)
        // console.log("Button toggle PRE CONDITIONAL")

        // length of email panel is checked for chars so the email icon displays if there is an actual email, and does not display for the panal info of "no email" or "Click country for..."
        if (( fidoCheckbox.checked || uucpCheckbox.checked || tcpCheckbox.checked) ){
            // firstIcon.style.display = "inline";
            // tcpIcon.style.display = "inline";
            // console.log(emailPanel.innerHTML.trim());
            // console.log("BUTTON TIME (first toggle)")
            // country has ONLY first email data
            if((emailPanel.innerHTML === "" || emailPanel.innerHTML === "Email body") && emailBodyData[country_ISO].text.length > 10){
                tcpIcon.style.display = "none";
                firstIcon.style.display = "inline"
            }
            // country has both tcp and first email data
            else{
                tcpIcon.style.display = "inline"
                firstIcon.style.display = "inline"
            }
        }
};

const tableBody = document.getElementById('connectivityTableBody');

tableBody.addEventListener('change', function(event) {
    console.log(   document.querySelectorAll('input[name="source"]:checked'))
//   if (event.target.type === 'checkbox') {
//     // Checkbox change logic here
//     console.log('Checkbox changed:', event.target.id, 'Status:', event.target.checked);
//   }
});

const legendImage = document.getElementById('legendImage');
legendImage.addEventListener('click', function(event) {
    console.log(document.querySelectorAll('input[name="source"]:checked'))
//   if (event.target.type === 'checkbox') {
//     // Checkbox change logic here
//     console.log('Checkbox changed:', event.target.id, 'Status:', event.target.checked);
//   }
});


// Function specifically for html button toggle
function secondButtonToggle(){
    var firstIcon = document.getElementById("firstEmailButton");
    var tcpIcon = document.getElementById("tcpEmailButton");
    const fidoCheckbox = document.getElementById('fido');
    const uucpCheckbox = document.getElementById('uucp');
    const tcpCheckbox = document.getElementById('tcp');
    const country_ISO = document.getElementById("countryCode").innerHTML
    console.log("(secondButtonToggle) country code =", country_ISO)
    
    if (fidoCheckbox.checked || uucpCheckbox.checked || tcpCheckbox.checked){
        buttonToggle(country_ISO)
    }
    else{
        console.log("(second toggle) clear icons")
        firstIcon.style.display = "none";
        tcpIcon.style.display = "none";
    };
}

// Function to update the email header text
function updateEmailHeaderText(newText) {
    document.getElementById("emailDataHeader").textContent = newText;
}

function setEmailPanel(country_ISO){
    if (pingData[country_ISO] != undefined){
        $('#emailInner').css('display', "block");
        $('#noEmail').css('display', "none");
        updateEmailHeaderText("First known TCP/IP ping");

        // get senders name and email
        var emailFrom = emailContact[pingData[country_ISO].From_code].Name;
        emailFrom += " &lt;" + emailContact[pingData[country_ISO].From_code].Email +"&gt;"
    

        // get emailTo list, if not empty, and get contact name and email
        if (pingData[country_ISO].To_code != ""){
            var emailToList = pingData[country_ISO].To_code.split(",");
            emailToList = emailToList.map(val => " "+ emailContact[val.trim()].Name + " &lt;" + emailContact[val.trim()].Email + "&gt;");
        }else{
            emailToList = ""
        }


        // get email CC list, if not empty, and get contact name and email
        if (pingData[country_ISO].CC != ""){
            var emailCCList = pingData[country_ISO].CC.split(",");
            emailCCList = emailCCList.map(val => " "+ emailContact[val.trim()].Name + " &lt;" + emailContact[val.trim()].Email + "&gt;");
        }else{
            emailCCList = ""
        }
        

        // get email body text if it exists
        var emailBody = (typeof tcpBodyData[country_ISO] === "undefined" ? "Email body": tcpBodyData[country_ISO].text);

        // set email related spans 
        document.getElementById('firstEmailLink').href = 'https://nsrc.org/db/lookup/report.php?' + pingData[country_ISO].URL
       
        $('#expandEmailButton').css('display', "inline");
        $('#firstEmailLinkButton').css('display', "inline");
        
        
        document.getElementById("firstEmailFrom").innerHTML = emailFrom;
        document.getElementById("firstEmailCC").innerHTML = emailCCList;
        document.getElementById("firstEmailTo").innerHTML = emailToList;
        document.getElementById("firstEmailDate").innerHTML = pingData[country_ISO].Date;
        document.getElementById("firstEmailSubject").innerHTML = pingData[country_ISO].Subject;
        document.getElementById("firstEmailText").innerHTML = emailBody;

        // set ModalEmail related spans 
        document.getElementById("ModalTitleInner").innerHTML = "Initial TCP/IP connectivity email from " + currentClickFeature;
        document.getElementById("ModalfirstEmailFrom").innerHTML = emailFrom;
        document.getElementById("ModalfirstEmailCC").innerHTML = emailCCList;
        document.getElementById("ModalfirstEmailTo").innerHTML = emailToList;
        document.getElementById("ModalfirstEmailDate").innerHTML = pingData[country_ISO].Date;
        document.getElementById("ModalfirstEmailSubject").innerHTML = pingData[country_ISO].Subject;
        document.getElementById("ModalfirstEmailText").innerHTML = emailBody;

    } else {
        console.log("No email")

        // set email related spans
        document.getElementById("firstEmailFrom").innerHTML = "";
        document.getElementById("firstEmailTo").innerHTML = "";
        document.getElementById("firstEmailCC").innerHTML = "";
        document.getElementById("firstEmailDate").innerHTML ="";
        document.getElementById("firstEmailSubject").innerHTML ="";
        document.getElementById("firstEmailText").innerHTML = "";
        
        //hide inner email 
        document.getElementById('noEmail').innerHTML = "No connectivity email to display";
        $('#noEmail').css('display', "block");
        $('#emailInner').css('display', "none");
    }
}
function setFirstEmailPanel(country_ISO){
    if (firstEmailData[country_ISO] != undefined){
        $('#emailInner').css('display', "block");
        $('#noEmail').css('display', "none");

    
        // get senders name and email
        var emailFrom = emailContact[firstEmailData[country_ISO].From_code].Name;
        emailFrom += " &lt;" + emailContact[firstEmailData[country_ISO].From_code].Email +"&gt;"
        

        // get emailTo list, if not empty, and get contact name and email
        if (firstEmailData[country_ISO].To_code != ""){
            var emailToList = firstEmailData[country_ISO].To_code.split(",");
            emailToList = emailToList.map(val => " "+ emailContact[val.trim()].Name + " &lt;" + emailContact[val.trim()].Email + "&gt;");
        }else{
            emailToList = ""
        }


        // get email CC list, if not empty, and get contact name and email
        if (firstEmailData[country_ISO].CC != ""){
            var emailCCList = firstEmailData[country_ISO].CC.split(",");
            emailCCList = emailCCList.map(val => " "+ emailContact[val.trim()].Name + " &lt;" + emailContact[val.trim()].Email + "&gt;");
        }else{
            emailCCList = ""
        }
        

        // get email body text if it exists
        var emailBody = (typeof emailBodyData[country_ISO] === "undefined" ? "Email body": emailBodyData[country_ISO].text);

        // set email related spans 
        document.getElementById('firstEmailLink').href = 'https://nsrc.org/db/lookup/report.php?' + firstEmailData[country_ISO].URL
       
        $('#expandEmailButton').css('display', "inline");
        $('#firstEmailLinkButton').css('display', "inline");
        
        
        document.getElementById("firstEmailFrom").innerHTML = emailFrom;
        document.getElementById("firstEmailCC").innerHTML = emailCCList;
        document.getElementById("firstEmailTo").innerHTML = emailToList;
        document.getElementById("firstEmailDate").innerHTML = firstEmailData[country_ISO].Date;
        document.getElementById("firstEmailSubject").innerHTML = firstEmailData[country_ISO].Subject;
        document.getElementById("firstEmailText").innerHTML = emailBody;

        // set ModalEmail related spans 
        document.getElementById("ModalTitleInner").innerHTML = "First known message from " + currentClickFeature;
        document.getElementById("ModalfirstEmailFrom").innerHTML = emailFrom;
        document.getElementById("ModalfirstEmailCC").innerHTML = emailCCList;
        document.getElementById("ModalfirstEmailTo").innerHTML = emailToList;
        document.getElementById("ModalfirstEmailDate").innerHTML = firstEmailData[country_ISO].Date;
        document.getElementById("ModalfirstEmailSubject").innerHTML = firstEmailData[country_ISO].Subject;
        document.getElementById("ModalfirstEmailText").innerHTML = emailBody;

    } else {
        console.log("No email")

        // set email related spans
        document.getElementById("firstEmailFrom").innerHTML = "";
        document.getElementById("firstEmailTo").innerHTML = "";
        document.getElementById("firstEmailCC").innerHTML = "";
        document.getElementById("firstEmailDate").innerHTML ="";
        document.getElementById("firstEmailSubject").innerHTML ="";
        document.getElementById("firstEmailText").innerHTML = "";
        
        //hide inner email 
        document.getElementById('noEmail').innerHTML = "No connectivity email to display";
        $('#noEmail').css('display', "block");
        $('#emailInner').css('display', "none");
    }
}

var selectPanel = document.getElementById("countrySelect");
// this will stop the oceanlayer.click of clearSelection() going off, if the mouse is on the selector
selectPanel.addEventListener('click', function(event){
    event.stopPropagation()
})
// load data from json into selector
for(var data in selectorData){
    // console.log(firstEmailData[data])
    var option = document.createElement("option");
    var countryName = selectorData[data].country
    var countryISO = data
    option.text = countryName;
    option.value = countryISO;
    selectPanel.appendChild(option);
}

function selectorInfo(){
    console.log('selectorInfo()', selectPanel.value)
    var countryISO = selectPanel.value
    populateinfoPanel(countryISO)
}

let dnssecCountriesCP = Object.values(selectorData).filter(function (feature) {
    return feature.dnssec == 'TRUE'
})
var dnssecList = []
for(country of dnssecCountriesCP){
    dnssecList.push(country.iso_a2)
}
// Toggle DNSSEC label colors on map
function setDNSSec(){
    if(document.getElementById("DNS").checked == true){
        // set map
        console.log('hereher')
        map.setPaintProperty('Africa Country Labels','text-color', [
            'match',
            ['get', 'ISO_A2'],
            dnssecList, 
            '#fff',          
            '#000000'             
        ])
        map.setPaintProperty('Africa Country Labels','text-halo-width', [
            'match',
            ['get', 'ISO_A2'],
            dnssecList, 
            1.3,          
            0             
        ])

        // #128274 dnssec color
        // add legend values
        document.getElementById('dns_colon').innerHTML = ":"
        document.getElementById('dnsValueT').style.display = "inline"
        document.getElementById('dnsValueF').style.display = "inline"

    } else {
        map.setPaintProperty('Africa Country Labels','text-halo-width', 0)
        map.setPaintProperty('Africa Country Labels','text-color','#000000')
        // remove legend values
        document.getElementById('dns_colon').innerHTML = "&nbsp;"
        document.getElementById('dnsValueT').style.display = "none"
        document.getElementById('dnsValueF').style.display = "none"

    }

}

// singles for lone colors on >1 filters
let singleFido = Object.values(selectorData).filter(function (feature) {
    return feature.fido != 'N/A'
})
let singleUUCP = Object.values(selectorData).filter(function (feature) {
    return feature.uucp != 'N/A'
})
let singleTCP = Object.values(selectorData).filter(function (feature) {
    return feature.tcp_ip != 'N/A'
})

// center grey color on all filters
let allThreeData = Object.values(selectorData).filter(function (feature) {
    return feature.tcp_ip != 'N/A' && feature.fido != 'N/A' && feature.uucp != 'N/A'
})

// doubles are mixed colors on >1 filters
let doubleFidoUUCP = Object.values(selectorData).filter(function (feature) {
    return feature.fido != 'N/A' && feature.uucp != 'N/A'
})
let doubleFidoTCP = Object.values(selectorData).filter(function (feature) {
    return feature.tcp_ip != 'N/A' && feature.fido != 'N/A'
})
let doubleTCPUUCP = Object.values(selectorData).filter(function (feature) {
    return feature.tcp_ip != 'N/A' && feature.uucp != 'N/A'
})


// update map colors based on check boxes
function setConnectivity(){
    map.setPaintProperty('Country Fills', 'fill-color', 'rgba(0,0,0,0)')

    console.log('setConnectivity()')
    var matchExpression = ['match', ['get', 'ISO_A2']]
    var connectivityString = ''

    // set label colors  (depends if each box is checked or not)
       if (document.getElementById("fido").checked) {
            $('#fidoDate').css('color', "white");
            $('#fidoDate').css('background-color', FIDO_color);
        } else {
            $('#fidoDate').css('color', "#5d6468");
            $('#fidoDate').css('background-color', "transparent");

        };
        if (document.getElementById("tcp").checked) {
            $('#tcpDate').css('color', "white");
            $('#tcpDate').css('background-color', TCP_color);
        } else {
            $('#tcpDate').css('color', "#5d6468");
            $('#tcpDate').css('background-color', "transparent");
        };
        if (document.getElementById("uucp").checked) {
            $('#uucpDate').css('color', "white");
            $('#uucpDate').css('background-color', UUCP_color);
        } else {
            $('#uucpDate').css('color', "#5d6468");
            $('#uucpDate').css('background-color', "transparent");
        };


    // set SVG legend colors (depends on which combo of boxes are checked)
    if (document.querySelectorAll('input[name="source"]:checked').length > 0){
     if (document.querySelectorAll('input[name="source"]:checked').length == 1){
        // Only FIDO
        if (document.getElementById("fido").checked == true){
            d3.select("#Outline").style("outline", "#222")
            d3.select("#UUCP-area").style("fill", "transparent")
            d3.select("#FIDO-area").style("fill", FIDO_color)
            d3.select("#TCP-area").style("fill", "transparent")
            d3.select("#TU-area").style("fill", "transparent");
            d3.select("#FU-area").style("fill", "transparent");
            d3.select("#FT-area").style("fill", "transparent"); 
            d3.select("#ALL-area").style("fill", "transparent");
            d3.select("#ALL-text").style("fill", text_color);
            for(feature of singleFido){
                matchExpression.push(feature.iso_a2, FIDO_color)
            }
            matchExpression.push("rgb(238, 238, 238)")
        } else if (document.getElementById("uucp").checked == true) {
            //Only UUCP
            d3.select("#UUCP-area").style("fill", UUCP_color)
            d3.select("#FIDO-area").style("fill", "transparent")
            d3.select("#TCP-area").style("fill", "transparent")
            d3.select("#TU-area").style("fill", "transparent");
            d3.select("#FU-area").style("fill", "transparent");
            d3.select("#FT-area").style("fill", "transparent"); 
            d3.select("#ALL-area").style("fill", "transparent");
            d3.select("#ALL-text").style("fill", text_color);
            for(feature of singleUUCP){
                matchExpression.push(feature.iso_a2, UUCP_color)
            }
            matchExpression.push("rgb(238, 238, 238)")
        } else if (document.getElementById("tcp").checked == true){
            // only tcp
            d3.select("#UUCP-area").style("fill", "transparent")
            d3.select("#FIDO-area").style("fill", "transparent")
            d3.select("#TCP-area").style("fill", TCP_color) 
            d3.select("#TU-area").style("fill", "transparent");
            d3.select("#FU-area").style("fill", "transparent");
            d3.select("#FT-area").style("fill", "transparent"); 
            d3.select("#ALL-area").style("fill", "transparent");
            d3.select("#ALL-text").style("fill", text_color);
            for(feature of singleTCP){
                matchExpression.push(feature.iso_a2, TCP_color)
            }
            matchExpression.push("rgb(238, 238, 238)")
        }
     } else if(document.querySelectorAll('input[name="source"]:checked').length == 3){
         // ALL 3
            d3.select("#UUCP-area").style("fill", UUCP_color);
            d3.select("#FIDO-area").style("fill", FIDO_color);
            d3.select("#TCP-area").style("fill", TCP_color);
            d3.select("#TU-area").style("fill", TU_color);
            d3.select("#FU-area").style("fill", FU_color);
            d3.select("#FT-area").style("fill", FT_color);
            d3.select("#ALL-area").style("fill", all_color);
            d3.select("#ALL-text").style("fill", text_color);
            for(feature of allThreeData){
                matchExpression.push(feature.iso_a2, all_color)
            }
            for(feature of doubleFidoUUCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, FU_color)
                }
            }
            for(feature of doubleFidoTCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, FT_color)
                }
            }
            for(feature of doubleTCPUUCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, TU_color)
                }
            }
            for(feature of singleFido){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, FIDO_color)
                }
            }

            for(feature of singleTCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, TCP_color)
                }
            }

            for(feature of singleUUCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, UUCP_color)
                }
            }


            matchExpression.push("rgb(238, 238, 238)")

     } else if(document.querySelectorAll('input[name="source"]:checked').length >1){
        // add cases for combos of two

         // FIDO and TCP
         if (document.getElementById("fido").checked == true && document.getElementById("tcp").checked == true){
            d3.select("#UUCP-area").style("fill", "transparent");
            d3.select("#UUCP-area").attr("title", "UUCP color");
            d3.select("#FIDO-area").style("fill", FIDO_color);
            d3.select("#TCP-area").style("fill", TCP_color);
            d3.select("#TU-area").style("fill", "transparent");
            d3.select("#FU-area").style("fill", "transparent");
            d3.select("#FT-area").style("fill", FT_color);
            d3.select("#ALL-area").style("fill", "transparent");
            document.getElementById("legendImage").src='img/legend-02.svg'

            // mixed yellow color
            for(feature of doubleFidoTCP){
                matchExpression.push(feature.iso_a2, FT_color)
            }

            for(feature of singleFido){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, FIDO_color)
                }
            }

            for(feature of singleTCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, TCP_color)
                }
            }
            matchExpression.push("rgb(238, 238, 238)")

        } 
         else if(document.getElementById("uucp").checked == true && document.getElementById("tcp").checked == true){
            // UUCP AND TCP
            d3.select("#UUCP-area").style("fill", UUCP_color);
            d3.select("#FIDO-area").style("fill", "transparent");
            d3.select("#TCP-area").style("fill", TCP_color);
            d3.select("#TU-area").style("fill", TU_color);
            d3.select("#FU-area").style("fill", "transparent");
            d3.select("#FT-area").style("fill", "transparent"); 
            d3.select("#ALL-area").style("fill", "transparent");
            for(feature of doubleTCPUUCP){
                matchExpression.push(feature.iso_a2, TU_color)
            }
            for(feature of singleTCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, TCP_color)
                }
            }
            for(feature of singleUUCP){
                if(!matchExpression.includes(feature.iso_a2)){
                    matchExpression.push(feature.iso_a2, UUCP_color)
                }
            }
            matchExpression.push("rgb(238, 238, 238)")
        }  
         else if 
            // UUCP and FIDO
            (document.getElementById("uucp").checked == true && document.getElementById("fido").checked == true){
                d3.select("#UUCP-area").style("fill", UUCP_color);
                d3.select("#FIDO-area").style("fill", FIDO_color);
                d3.select("#TCP-area").style("fill", "transparent");
                d3.select("#TU-area").style("fill", "transparent");
                d3.select("#FU-area").style("fill", FU_color);
                d3.select("#FT-area").style("fill", "transparent"); 
                d3.select("#ALL-area").style("fill", "transparent");
                for(feature of doubleFidoUUCP){
                    matchExpression.push(feature.iso_a2, FU_color)
                }
                for(feature of singleFido){
                    if(!matchExpression.includes(feature.iso_a2)){
                        matchExpression.push(feature.iso_a2, FIDO_color)
                    }
                }    
                for(feature of singleUUCP){
                    if(!matchExpression.includes(feature.iso_a2)){
                        matchExpression.push(feature.iso_a2, UUCP_color)
                    }
                }
                matchExpression.push("rgb(238, 238, 238)")
            }
        } // end 2 checkboxes
    }else {
        console.log('ELSE IN SETCON()')
         connectivityString = `
            #layer {   
              polygon-fill:  transparent;
            }`
            d3.select("#UUCP-area").style("fill", UUCP_color);
            d3.select("#FIDO-area").style("fill", FIDO_color);
            d3.select("#TCP-area").style("fill", TCP_color);
            d3.select("#TU-area").style("fill", TU_color);
            d3.select("#FU-area").style("fill", FU_color);
            d3.select("#FT-area").style("fill", FT_color);
            d3.select("#ALL-area").style("fill", all_color);

    }
    // console.log(matchExpression)
    map.setPaintProperty('Country Fills', 'fill-color', matchExpression)
// connectivityStyle.setContent(connectivityString);  
}
            
 // legend SVG
            
  


// add legend SVG interaction
function setClickFunctions(){
    console.log("setClickFunctions()")
    //"[id*='FIDO']" is wild card selection for all IDs with 'FIDO' selects "#FIDO-area" and "#FIDO-text"
    d3.selectAll("[id*='FIDO']").on("click", function() {
        document.getElementById("fido").checked = true;
        document.getElementById("uucp").checked = false;
        document.getElementById("tcp").checked = false;
        
        setConnectivity();
    })
    d3.selectAll("[id*='UUCP']").on("click", function() {
        document.getElementById("fido").checked = false;
        document.getElementById("uucp").checked = true;
        document.getElementById("tcp").checked = false;
        setConnectivity();
    })
    d3.selectAll("[id*='TCP']").on("click", function() {
        document.getElementById("fido").checked = false;
        document.getElementById("uucp").checked = false;
        document.getElementById("tcp").checked = true;
        setConnectivity();
    })
    d3.selectAll("[id*='ALL']").on("click", function() {
        document.getElementById("fido").checked = true;
        document.getElementById("uucp").checked = true;
        document.getElementById("tcp").checked = true;
        setConnectivity();
    })
    d3.selectAll("[id*='FT']").on("click", function() {
        document.getElementById("fido").checked = true;
        document.getElementById("uucp").checked = false;
        document.getElementById("tcp").checked = true;
        setConnectivity();
    })
    d3.selectAll("[id*='FU']").on("click", function() {
        document.getElementById("fido").checked = true;
        document.getElementById("uucp").checked = true;
        document.getElementById("tcp").checked = false;
        setConnectivity();
    })
    d3.selectAll("[id*='TU']").on("click", function() {
        document.getElementById("fido").checked = false;
        document.getElementById("uucp").checked = true;
        document.getElementById("tcp").checked = true;
        setConnectivity();
    })
}


function sortTableByDate(){
    const tbody = $('#connectivityTableBody');
    const rows = tbody.find('tr').sort(function(a, b) {
        let ap = $(a).find('.conDate');
        let bp = $(b).find('.conDate');
        
        // if inner HTML exists (length > 0) 
        if (ap.length && bp.length) {
//            console.log (ap[0].innerHTML)
//            console.log (bp[0].innerHTML)
            return ap[0].innerHTML > bp[0].innerHTML ? 1 : -1;
        }
    });
    
    // add the sorted rows
    tbody.append(rows);
}
