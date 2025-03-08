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
	preserveDrawingBuffer: true
});

 //note, need to hide credentials
 var apiKey= '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9';//master //'Uz1nqPBWCQVSAD_NrX23Lw';
 var username= 'infographics';

var client = new carto.Client({
  apiKey: apiKey,
  username: username
});

var client2 = new carto.Client({
  apiKey: apiKey,
  username: username
});

var client3 = new carto.Client({
  apiKey: apiKey,
  username: username
});
var client4 = new carto.Client({
  apiKey: apiKey,
  username: username
});

var sqlOcean = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator FROM ne_50m_ocean`


//background regions

var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, region, url FROM regions_dissolved`

var regionsDatasetForBoundaries = new carto.source.SQL(sqlRegions);
var regionsStyle = new carto.style.CartoCSS(`
    #layer::glow{ 
      line-join: round;
      line-cap: round;
    }

    #layer::glow[region="Africa"] {
     ::crop{
        line-opacity: 1;
        polygon-opacity:0.3;
        line-width: 5;
        image-filters: agg-stack-blur(10,10);
        line-join: round;
        line-cap: round;
        comp-op: dst-in; 
      }
        line-color: `+region_color+`;
        polygon-fill: `+region_color+`;
    }
    #layer::glow[region!="Africa"] {
     ::crop{
        line-opacity: 1;
        polygon-opacity:0.3;
        line-width: 5;
        image-filters: agg-stack-blur(10,10);
        line-join: round;
        line-cap: round;
        comp-op: dst-in; 
      }
        line-color: `+region_color+`;
        polygon-fill: #EEE;
    }
  `);

var regionsLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsStyle);
// end region background layer 


// // SQL connectivity start
var sqlConnectivity =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, country, aff_iso, iso_a2, cctld, dns_name, TO_CHAR(uucp, 'YYYY-MM-DD') as uucp, TO_CHAR(tcp_ip, 'YYYY-MM-DD') as tcp_ip, TO_CHAR(fido, 'YYYY-MM-DD') as fido, hascable, dnssec`;

//   fieldArray.forEach(function (item, index) {
//     sqlConnectivity += ',' + item;
//   });

sqlConnectivity += ` FROM africaconnectivity_mar_2023`;
// SQL connectivity end

// connectivity layer
var connectivityData = new carto.source.SQL(sqlConnectivity);
// other style options (not currently used)
// polygon-fill: ramp([hascable], (#5F4690, transparent), ("X"), "=");
// polygon-fill:  ramp([fido], (transparent, #00CCAA), (0), "<");
// [fido != null ]#layer 
var connectivityStyle = new  carto.style.CartoCSS(`
    #tcp_ip[tcp_ip != null ]  {   
      polygon-fill:  ` + TCP_color + `;
      polygon-opacity: 1;
      polygon-comp-op: color-burn;
    }
    #other[tcp_ip = null ]  {   
      polygon-fill: ` + null_color +`;
      polygon-opacity: 1;
      polygon-comp-op: color-burn;
    }

`);

var borderStyle = new carto.style.CartoCSS(`
   #layer::outline {
      line-width: 1.5;
      line-color: #888;
      line-opacity: 0.75;
    }
`);

var labelStyle = new carto.style.CartoCSS(`
    #layer::labels{
            text-name: [aff_iso];
            text-face-name: "Lato Bold";
            text-fill: ramp([dnssec], (#222, #222), ("TRUE"), =);
            text-halo-fill: ramp([dnssec], (#128274, #222), ("TRUE"), =);
            text-halo-radius: ramp([dnssec], (0, 0), ("TRUE"), =);
    }
`); // text-fill: white;



var borderLayer = new carto.layer.Layer(connectivityData, borderStyle)


//    var DNSSecLayer = new carto.layer.Layer(connectivityData, DNSSecStyle)
var labelLayer = new carto.layer.Layer(connectivityData, labelStyle,{
  featureOverColumns: ['country','uucp','fido','tcp_ip','dns_name','iso_a2','dnssec']
});


var connectivityLayer = new carto.layer.Layer(connectivityData, connectivityStyle,{
  featureOverColumns: ['country','uucp','fido','tcp_ip','dns_name','iso_a2','dnssec']
});


// Hover/click functions
var currentClickFeature = "";
var currentClickCountryCode = ""

labelLayer.on('featureClicked', function(featureEvent) {
    populateinfoPanel(featureEvent);
    // console.log('label layer clicked')
});

connectivityLayer.on('featureClicked', function(featureEvent) {
    populateinfoPanel(featureEvent);
    currentHoverFeature = "";
    // console.log('connectivity layer clicked')
});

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
    console.log(map.getStyle().layers, selectorData)
    // selectTest = selectorData
})

// for the hover popup on countries
map.on('mousemove', 'Country Fills', (data) => {
    // document.getElementById('map').style.cursor = 'pointer !important'
    $(".mapboxgl-canvas-container.mapboxgl-interactive").css('cursor', 'pointer')
    // console.log(data)
    // console.log(currentLngLat)
    var iso_a2 = data.features[0].properties.ISO_A2
    // console.log(iso_a2)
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

map.on('click', 'water', (data) => {
    // console.log('clicked water')
    clearSelection()
})

map.on('click', 'Worldwide Region Fill', (data) => {
    // console.log('clicked water')
    clearSelection()
})


// map.on('mouseenter', 'water' ,(){
//     document.getElementById('map').style.cursor = 'auto !important'
// })





// add the new zoom control to the map
// var zoomHome = new L.Control.zoomHome();
// zoomHome.addTo(map);

// custom zoom bar control that includes a Zoom Home function
// L.Control.zoomHome = L.Control.extend({
//   options: {
//       position: 'topright',
//       zoomInText: '<i class="fa fa-plus" style="line-height:1.65;"></i>',
//       zoomInTitle: 'Zoom in',
//       zoomOutText: '<i class="fa fa-minus" style="line-height:1.65;"></i>',
//       zoomOutTitle: 'Zoom out',
//       zoomHomeText: '<i class="fa fa-home" style="line-height:1.65;"></i>',
//       zoomHomeTitle: 'Zoom home'
      
//   },

//   onAdd: function (map) {
//       var controlName = 'gin-control-zoom',
//           container = L.DomUtil.create('div', controlName + ' leaflet-bar'),
//           options = this.options;

//       this._zoomInButton = this._createButton(options.zoomInText, options.zoomInTitle,
//       controlName + '-in', container, this._zoomIn);
//       this._zoomHomeButton = this._createButton(options.zoomHomeText, options.zoomHomeTitle,
//       controlName + '-home', container, this._zoomHome);
//       this._zoomOutButton = this._createButton(options.zoomOutText, options.zoomOutTitle,
//       controlName + '-out', container, this._zoomOut);

//       this._updateDisabled();
//       map.on('zoomend zoomlevelschange', this._updateDisabled, this);

//       return container;
//   },

//   onRemove: function (map) {
//       map.off('zoomend zoomlevelschange', this._updateDisabled, this);
//   },

//   _zoomIn: function (e) {
//       this._map.zoomIn(e.shiftKey ? 3 : 1);
//   },

//   _zoomOut: function (e) {
//       this._map.zoomOut(e.shiftKey ? 3 : 1);
//   },

//   _zoomHome: function (e) {
//       map.setView([lat, lng], zoom);
//   },

//   _createButton: function (html, title, className, container, fn) {
//       var link = L.DomUtil.create('a', 'className', container);
//       link.innerHTML = html;
//       link.href = '#';
//       link.title = title;

//       L.DomEvent.on(link, 'mousedown dblclick', L.DomEvent.stopPropagation)
//           .on(link, 'click', L.DomEvent.stop)
//           .on(link, 'click', fn, this)
//           .on(link, 'click', this._refocusOnMap, this);

//       return link;
//   },

//   _updateDisabled: function () {
//       var map = this._map,
//           className = 'leaflet-disabled';

//       L.DomUtil.removeClass(this._zoomInButton, className);
//       L.DomUtil.removeClass(this._zoomOutButton, className);

//       if (map._zoom === map.getMinZoom()) {
//           L.DomUtil.addClass(this._zoomOutButton, className);
//       }
//       if (map._zoom === map.getMaxZoom()) {
//           L.DomUtil.addClass(this._zoomInButton, className);
//       }
//   }
// });

// Set help window to open on load
document.getElementById('helpWindow-HowTo').style.display = "block"


// Add layers to map
// client.addLayers([regionsLayer, oceanLayer]);
// client.getLeafletLayer().addTo(map);

// client2.addLayer(connectivityLayer);
// client2.getLeafletLayer().addTo(map);

// client3.addLayer(borderLayer);
// client3.getLeafletLayer().addTo(map);

// client4.addLayer(labelLayer);
// client4.getLeafletLayer().addTo(map);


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
    // if (currentClickFeature != isoData.country){
        // // display correct "clear selection button"
        // document.getElementById('clearButton').classList.add("show")
        // document.getElementById('clearButton2').classList.add("show") // for mobile
        // document.getElementById('clearButton').classList.add("none")
        // document.getElementById('clearButton2').classList.add("none") // for mobile
        var selection = selectorData[isoData]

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
        
        // set click color to country on the map 
        // var styleString = `
        //     #layer::outline[iso_a2 != '`+featureEvent.data.iso_a2+`' ]{   
        //         line-color: #888; line-width: 1.5;
        //     }
        //     #layer::outlineSelected[iso_a2 = '`+featureEvent.data.iso_a2+`' ]  {   
        //         line-color: #111; line-width: 3;
        //     }`;
        // borderStyle.setContent(styleString);
           
           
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

    // }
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
    // // console.log(countryISO.toString())
    // var array = selectorData[countryISO.toString()]
    // console.log(array)

    // populateinfoPanel({
    //     "data": {
    //         "country": "South Africa",
    //         "dns_name": ".za",
    //         "dnssec": "TRUE",
    //         "iso_a2": "ZA",
    //         "fido": "1988-10-01",
    //         "tcp_ip": "1991-11-01",
    //         "uucp": "1989-02-21"
    //     }
    // })
    populateinfoPanel(countryISO)
}

// Toggle DNSSEC label colors on map
function setDNSSec(){
    if(document.getElementById("DNS").checked == true){
        // set map
        styleString = `#layer::labels{
            text-name: [aff_iso];
            text-face-name: "Lato Black";
            text-fill: ramp([dnssec], (#FFF, #222), ("TRUE"), =);
            text-halo-fill: ramp([dnssec], (#128274, #222), ("TRUE"), =);
            text-halo-radius: ramp([dnssec], (1.5, 0), ("TRUE"), =);
        }` 
        // set legend
        // add legend values
        document.getElementById('dns_colon').innerHTML = ":"
        document.getElementById('dnsValueT').style.display = "inline"
        document.getElementById('dnsValueF').style.display = "inline"

    } else {
        // set map
        styleString = `#layer::labels{
            text-name: [aff_iso];
            text-face-name: "Lato Bold";
            text-fill: #222;
            text-halo-radius:0;
        }` 
        // remove legend values
        document.getElementById('dns_colon').innerHTML = "&nbsp;"
        document.getElementById('dnsValueT').style.display = "none"
        document.getElementById('dnsValueF').style.display = "none"

    }

    labelStyle.setContent(styleString);

}

// update map colors based on check boxes
function setConnectivity(){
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

            let filteredData = Object.values(selectorData).filter(function (feature) {
                return feature.fido != 'N/A'
            })

            for(feature of filteredData){
                // console.log(feature)
                matchExpression.push(feature.iso_a2, FIDO_color)
            }
            matchExpression.push("rgb(238, 238, 238)")
            // console.log(filteredData)
            

            connectivityString = `#fido[fido != null ]  {   
              polygon-fill:  ` + FIDO_color + `;
              polygon-opacity: 1;
            }
              #other[fido = null ]  {   
                polygon-fill:  `+ null_color + `;
                polygon-opacity: 1;
                polygon-comp-op: color-burn;
            }`
            //document.getElementById("legendImage").src='img/legend-F-01.svg'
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
            connectivityString = `
            #uucp[uucp != null ]  {   
              polygon-fill:  ` + UUCP_color + `;
              polygon-opacity: 1;
              }
            #other[uucp = null]{
              polygon-fill: ` + null_color + `;
              polygon-opacity: 1;
              polygon-comp-op: color-burn;
            }`
            //document.getElementById("legendImage").src='img/legend-U-01.svg'
        } else if (document.getElementById("tcp").checked == true){
            // Only TCP
            connectivityString = `
            [tcp_ip != null ] #layer {   
              polygon-fill:  ` + TCP_color + `;
              polygon-opacity: 1;
            }
            #other[tcp_ip = null]{
              polygon-fill: ` + null_color + `;
              polygon-opacity: 1;
              polygon-comp-op: color-burn;
            }`

            d3.select("#UUCP-area").style("fill", "transparent")
            d3.select("#FIDO-area").style("fill", "transparent")
            d3.select("#TCP-area").style("fill", TCP_color) 
            d3.select("#TU-area").style("fill", "transparent");
            d3.select("#FU-area").style("fill", "transparent");
            d3.select("#FT-area").style("fill", "transparent"); 
            d3.select("#ALL-area").style("fill", "transparent");
            d3.select("#ALL-text").style("fill", text_color);
            //document.getElementById("legendImage").src='img/legend-T-01.svg'
        }
     } else if(document.querySelectorAll('input[name="source"]:checked').length == 3){
         // UUCP AND TCP
            d3.select("#UUCP-area").style("fill", UUCP_color);
            d3.select("#FIDO-area").style("fill", FIDO_color);
            d3.select("#TCP-area").style("fill", TCP_color);
            d3.select("#TU-area").style("fill", TU_color);
            d3.select("#FU-area").style("fill", FU_color);
            d3.select("#FT-area").style("fill", FT_color);
            d3.select("#ALL-area").style("fill", all_color);
            d3.select("#ALL-text").style("fill", text_color);
         // add selector for all three
         connectivityString = ` #all[fido != null][ tcp_ip != null][uucp != null ]{   
              polygon-fill: `+ all_color +`;
              polygon-opacity: 1;
            }
        #uucp_tcp[fido = null][uucp != null][ tcp_ip != null]  {   
              polygon-fill: ` + TU_color +`;
              polygon-opacity: 1;

            }
        #fido_tcp[fido != null][uucp = null][ tcp_ip != null]  {   
              polygon-fill: ` + FT_color + `;
              polygon-opacity: 1;

            }

        #tcp[tcp_ip != null ][fido = null][uucp = null ]{   
              polygon-fill:  ` + TCP_color + `;
              polygon-opacity: 1;

            }
        #tcp[tcp_ip = null ][fido != null][uucp = null ]{   
              polygon-fill:  ` + FIDO_color + `;
              polygon-opacity: 1;

            }
        #other[tcp_ip = null][fido = null][uucp = null]{
              polygon-fill: `+ null_color +`;
              polygon-opacity: 1;
        }`
         // document.getElementById("legendImage").src='img/legend-01.svg'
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
            connectivityString += `#fido_tcp[fido != null][ tcp_ip != null]  {   
              polygon-fill: `+ FT_color+` ;
              polygon-opacity: 1;

            }
            #fido[fido != null][ tcp_ip = null]  {   
              polygon-fill:  ` + FIDO_color + `;
              polygon-opacity: 1;

            }
            #tcp[fido = null][ tcp_ip != null]  {   
              polygon-fill:  ` + TCP_color + `;
              polygon-opacity: 1;

            }
            #other[fido = null][tcp_ip = null]{
              polygon-fill: ` + null_color + `;
              polygon-opacity: 1;
            }
            `

             document.getElementById("legendImage").src='img/legend-02.svg'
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

            connectivityString = `#uucp_tcp[uucp != null][ tcp_ip != null]  {   
              polygon-fill: ` + TU_color+ `;
              polygon-opacity: 1;
//                   line-width: 1.5;
//                  line-color: #FFF;

            }
            #uucp[uucp != null][ tcp_ip = null]  {   
              polygon-fill:  ` + UUCP_color + `;
              polygon-opacity: 1;
//                   line-width: 1.5;
//                  line-color: #FFF;

            }
            #tcp[uucp = null][ tcp_ip != null]  {   
              polygon-fill:  ` + TCP_color + `;
              polygon-opacity: 1;
//                   line-width: 1.5;
//                  line-color: #FFF;

            }
            #other[uucp = null][tcp_ip = null]{
              polygon-fill: `+ null_color +`;
              polygon-opacity: 1;
            }`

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
                connectivityString = `#uucp_fido[uucp != null][ fido != null]  {   
                  polygon-fill:` + FU_color + `;
                  polygon-opacity: 1;
//                      line-width: 1.5;
//                     line-color: #FFF;

                }
                #uucp[uucp != null][ fido = null]  {   
                  polygon-fill:  ` + UUCP_color + `;
                  polygon-opacity: 1;
//                       line-width: 1.5;
//                       line-color: #FFF;

                }
                #tcp[uucp = null][ fido != null]  {   
                  polygon-fill:  ` + FIDO_color + `;
                  polygon-opacity: 1;
//                      line-width: 1.5;
//                      line-color: #FFF;

                }
                #other[uucp = null][fido = null]{
                  polygon-fill: ` + null_color + `;
                  polygon-opacity: 1;
                }
                `

            }

        } // end 2 checkboxes
    }else {
         connectivityString = `
            #layer {   
              polygon-fill:  transparent;
            }`
         // UUCP AND TCP
            d3.select("#UUCP-area").style("fill", UUCP_color);
            d3.select("#FIDO-area").style("fill", FIDO_color);
            d3.select("#TCP-area").style("fill", TCP_color);
            d3.select("#TU-area").style("fill", TU_color);
            d3.select("#FU-area").style("fill", FU_color);
            d3.select("#FT-area").style("fill", FT_color);
            d3.select("#ALL-area").style("fill", all_color);

    }
    console.log('here', matchExpression)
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
