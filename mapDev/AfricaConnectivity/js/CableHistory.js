  // colors for maps
      // const UUCP_color = '#8A7FAC'
      // const TCP_color = '#AAD58B'
      // const FIDO_color = '#F5BA71'
      const region_color = '#BBB'
//      const TU_color = 'mix(' + UUCP_color + ', ' + TCP_color + ', 50%)';
//      const FT_color = 'mix(' + FIDO_color + ', ' + TCP_color + ', 50%)';
//      const FU_color = 'mix(' + FIDO_color + ', ' + UUCP_color + ', 50%)';
      // color mixer https://colordesigner.io/color-mixer
      // const TU_color = '#9daa9d';
      // const FT_color = '#d3c87e';
      // const FU_color = '#c49b91';
      // const all_color = 'rgb(131,121,112)'
      const underseaConnectivity_color = '#98328c';
      const newCable_color = '#e4b45e'
        
        
      const map = L.map('map', {
        zoomControl: false
      }).setView([2.0, 14.0], 3.5);
      map.scrollWheelZoom.disable();

      // L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}.png', {
      //   maxZoom: 18
      // }).addTo(map);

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

    var sqlOcean = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator FROM ne_50m_ocean`
    
        

    // background ocean layer 
    var oceansData = new carto.source.SQL(sqlOcean);
    var oceanStyle = new  carto.style.CartoCSS(`
       #layer {
            polygon-fill: #d8dde2;
            polygon-opacity:0.5;
        }
    `);
      
    var oceanLayer = new carto.layer.Layer(oceansData, oceanStyle);
    // end ocean layer

     //background regions

    var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, region, url FROM regions_dissolved`

    var regionsDatasetForBoundaries = new carto.source.SQL(sqlRegions);
    var regionsStyle = new  carto.style.CartoCSS(`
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

        // dates with data
    const fieldArray = ['q1_2001','q2_2003', 'q4_2005','q2_2009','q3_2009','q4_2009', 'q3_2010', 'q4_2010', 'q1_2011','q2_2012','q4_2013','q1_2016', 'q1_2017', 'q2_2017', 'q3_2018','q4_2018','q4_2019', 'q2_2020','q3_2020','q4_2020']

        // all dates
   const fieldArrayFull = ['q1_2001','q2_2001','q3_2001','q2_2003', 'q4_2005','q2_2009','q3_2009','q4_2009', 'q3_2010', 'q4_2010', 'q1_2011','q2_2012','q4_2013','q1_2016', 'q1_2017', 'q2_2017', 'q3_2018','q4_2018','q4_2019', 'q2_2020','q3_2020','q4_2020']// const fieldArray = ['q1_2001','q2_2003', 'q4_2005','q2_2009']

    var dateArray= []
    // find date equivalents for quarters in the fieldArray
    // eg q2_2001 = "2001-04-01
    fieldArray.forEach(function (item) {
        dateArray.push("'"+item.split('_')[1]+returnQuarter(item.split('_')[0]))
      });

    function returnQuarter(val){
      switch (val) {
          case 'q1':
            return "-01-01 00:00:00+00'";
          case 'q2':
             return "-04-01 00:00:00+00'";
          case 'q3':
            return "-07-01 00:00:00+00'";
          case 'q4':
            return "-10-01 00:00:00+00'";
        }
    }



    // SQL connectivity start
      var sqlConnectivity =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, country, aff_iso, iso_a2, cctld, dns_name, uucp, tcp_ip, fido, hascable, dnssec`;

      fieldArray.forEach(function (item, index) {
        sqlConnectivity += ',' + item;
      });

      sqlConnectivity += ` FROM africaconnectivity_july9_2021`;
     // SQL connectivity end

     // connectivity layer
      var connectivityData = new carto.source.SQL(sqlConnectivity);
// polygon-fill: ramp([hascable], (#5F4690, transparent), ("X"), "=");
// polygon-fill:  ramp([fido], (transparent, #00CCAA), (0), "<");
// [fido != null ]#layer 
    //   var connectivityStyle = new  carto.style.CartoCSS(`
    //     #tcp_ip[tcp_ip != null ]  {   
    //       polygon-fill:  ` + TCP_color + `;
    //       polygon-opacity: 1.0;
    //       line-width: 1.5;
    //       line-color: #FFF;
    //       polygon-comp-op: color-burn;
    //     }
    // `);

      var borderStyle = new carto.style.CartoCSS(`
       #layer::outline {
          line-width: 1.5;
          line-color: #FFF;
          line-opacity: 0.75;
        }
    `);

      var labelStyle = new carto.style.CartoCSS(`#layer::labels{
        text-name: [aff_iso];
        text-face-name: "Lato Bold";
        text-fill: white;
    }` ); // text-fill: white;
        

  
    var borderLayer = new carto.layer.Layer(connectivityData, borderStyle)
    
    var connectivityCountries="";
    
    var connectivityDataview = new carto.dataview.Category(connectivityData, 'country', {
	limit: 100 
    });
    client.addDataview(connectivityDataview);
    connectivityDataview.on('dataChanged', function(newData) {
        connectivityCountries = newData.categories.map(function(category) {
            return category.name;
        }).sort();
    //	console.log(connectivityCountries);
    //	refreshActivityTypesWidget(activityTypes);
        connectivityCountries.forEach(element => {
            var item = document.createElement("option");
            item.setAttribute("value", element);
            item.innerHTML = element;
            panel = document.getElementById('CountrySelect')
            panel.appendChild(item); 
        });
    });

//for (val in connectivityCountries){
//        // add item to list 
//    console.log(val);
//          var item = document.createElement("option");
//          item.setAttribute("value", val);
//          item.innerHTML = val;
//          panel = document.getElementById('CountrySelect')
//          panel.appendChild(item); 
//        }

    
//    var DNSSecLayer = new carto.layer.Layer(connectivityData, DNSSecStyle)
// REMOVE??
// var labelLayer = new carto.layer.Layer(connectivityData, labelStyle,{
    //   featureOverColumns: ['country','uucp','fido','tcp_ip','dns_name','iso_a2','dnssec']
    // });

    underseaStyleString = `#layer {   
          polygon-fill: `+ underseaConnectivity_color+ ` ;
          polygon-opacity:  0.25;
          line-width: 1.5;
          line-color: transparent;
        }`     

    // create a Style string for each year field  (filled)
    var underseaStyles = {}
    for (var i=0;i<fieldArray.length;i+=1){
        underseaStyles[fieldArray[i]] = new  carto.style.CartoCSS(`
       [`+fieldArray[i]+` != null ]` + underseaStyleString);
      }
   
    var  underseaOutlineStyleString = `#layer {   
          line-width: 2.0;
        line-color: ` + newCable_color + `;
        }`     

    // create a Style string for each year field   (outline)   
    var underseaOutlineStyles = {}
    for (var i=0;i<fieldArray.length;i+=1){
        underseaOutlineStyles[fieldArray[i]] = new  carto.style.CartoCSS(`
       [`+fieldArray[i]+` != null ]` + underseaOutlineStyleString);
      }

  
    // underseaStyle_q1_2001 =  new  carto.style.CartoCSS(`
    //    [q1_2001 != null ]` + underseaStyleString);
    // underseaStyle_q2_2003 =  new  carto.style.CartoCSS(`
    //    [q2_2003 != null ]` + underseaStyleString);
    // underseaStyle_q4_2005 =  new  carto.style.CartoCSS(`
    //    [q4_2005!= null ]` + underseaStyleString);
    // underseaStyle_q2_2009 =  new  carto.style.CartoCSS(`
    //    [q2_2009 != null ]` + underseaStyleString);
    // underseaStyle_q3_2009 =  new  carto.style.CartoCSS(`
    //    [q3_2009 != null ]` + underseaStyleString);
    // underseaStyle_q4_2009 =  new  carto.style.CartoCSS(`
    //    [q4_2009 != null ]` + underseaStyleString);
    // underseaStyle_q3_2010 =  new  carto.style.CartoCSS(`
    //    [q3_2010 != null ]` + underseaStyleString);
    // underseaStyle_q4_2010 =  new  carto.style.CartoCSS(`
    //    [q4_2010 != null ]` + underseaStyleString);
    // underseaStyle_q4_2010 =  new  carto.style.CartoCSS(`
    //    [q4_2010 != null ]` + underseaStyleString);

    // Remove
    // var connectivityLayer = new carto.layer.Layer(connectivityData, connectivityStyle,{
    //   featureOverColumns: ['country','uucp','fido','tcp_ip','dns_name','iso_a2','dnssec']
    // });

   
    // create a Layer for each year field 
    var underseaLayers = {}
    for (var i=0;i<fieldArray.length;i++){
        underseaLayers[fieldArray[i]] = new carto.layer.Layer(connectivityData, underseaStyles[fieldArray[i]])
      }


        // create a Layer for each year field 
    var underseaOutlineLayers = {}
    for (var i=0;i<fieldArray.length;i++){
        underseaOutlineLayers[fieldArray[i]] = new carto.layer.Layer(connectivityData, underseaOutlineStyles[fieldArray[i]])
      }

    // Hover functions
    var currentClickFeature = "";
    const popup = L.popup({
	closeButon: false
});

// REMOVE??
    // labelLayer.on('featureClicked', function(featureEvent) {
    //     populateinfoPanel(featureEvent);
    // });

    // REMOVE????
//     connectivityLayer.on('featureClicked', function(featureEvent) {
//         populateinfoPanel(featureEvent);
//         currentHoverFeature = "";
//     });

//     var currentHoverFeature = "";
//     connectivityLayer.on('featureOver', function(featureEvent) {
//         popup.setLatLng(featureEvent.latLng);
// //         console.log(featureEvent.data.country)
//         if(currentHoverFeature != featureEvent.data.country){
//             currentHoverFeature = featureEvent.data.country;
//             currentcountry_ISO = featureEvent.data.iso_a2.toUpperCase(); 
//             console.log(featureEvent.data.country);    
//             popup.setContent("<h4>"+currentHoverFeature+" <img width='20' src='https://nsrc.org/nsrc_images/flags/"+currentcountry_ISO+".gif'></h4>Click for connectivity details");
//             popup.setLatLng(featureEvent.latLng);
//             if (!popup.isOpen()){ 
//               popup.openOn(map);
//             }     
//         }
//     });

//     connectivityLayer.on('featureOut', function(featureEvent) {
//         map.closePopup(popup);

//     });



// REMOVE??
    // function clearEmailPanel(){
    //      // set email related spans 
    //            document.getElementById("firstEmailLink").innerHTML = "";
    //            document.getElementById("firstEmailFrom").innerHTML = "";
    //            document.getElementById("firstEmailTo").innerHTML = "";
    //            document.getElementById("firstEmailCC").innerHTML = "";
    //            document.getElementById("firstEmailDate").innerHTML ="";
    //            document.getElementById("firstEmailSubject").innerHTML ="";
    //            document.getElementById("firstEmailText").innerHTML = "";
    // }
    
    function cleanInfoPanel(){
      // Needs more code to clear all the info in info panel
      // Not currently called in JS, available if we want to clear later
      $('.colon').css('display', "none");
    }


// REMOVEEEE????
//     function populateinfoPanel(featureEvent){
//         //console.log(featureEvent);

//        // only set if entering a new country 
//        if (currentClickFeature != featureEvent.data.country){
//          // map.closePopup(popup); 
//           currentClickFeature = featureEvent.data.country;
//           var fido = (featureEvent.data.fido == null ? "N/A" : featureEvent.data.fido);
//           var uucp = (featureEvent.data.uucp == null ? "N/A" : featureEvent.data.uucp);
//           var tcp_ip = (featureEvent.data.tcp_ip == null ? "N/A" : featureEvent.data.tcp_ip);
//           var dns_sec = (featureEvent.data.dnssec);
//           var country_ISO = featureEvent.data.iso_a2.toUpperCase();
          
//           $('.colon').css('display', "inline");
           
//           // var popupContent = "<img width='200' src='https://nsrc.org/nsrc_images/flags/" + country_ISO + ".gif'><br><b>"+featureEvent.data.country + "</b><br><br>"

        
//             // set Country details   
//             document.getElementById("infoPanel").innerHTML = "Connectivity details in<br><a href='#' id='connectivityLink' target='_blank' title='Open NSRC connectivity page in a new tab'><img width='20' src='https://nsrc.org/nsrc_images/flags/" + country_ISO + ".gif'> <b>"+featureEvent.data.country + " ("+country_ISO+")</b> <span class='newWindow'></span></a>:"
           
 
//             if (document.getElementById("fido").checked) {
//                 $('#fidoDate').css('color', "white");
//                 $('#fidoDate').css('background-color', FIDO_color);
//             } else {
//                 $('#fidoDate').css('color', "#747D82");
//                 $('#fidoDate').css('background-color', "transparent");
//             };
//             if (document.getElementById("tcp").checked) {
//                 $('#tcpDate').css('color', "white");
//                 $('#tcpDate').css('background-color', TCP_color);
//             } else {
//                 $('#tcpDate').css('color', "#747D82");
//                 $('#tcpDate').css('background-color', "transparent");
//             };
//             if (document.getElementById("uucp").checked) {
//                 $('#uucpDate').css('color', "white");
//                 $('#uucpDate').css('background-color', UUCP_color);
//             } else {
//                 $('#uucpDate').css('color', "#747D82");
//                 $('#uucpDate').css('background-color', "transparent");
//             }   
           
//             document.getElementById("connectivityLink").href = 'https://nsrc.org/db/lookup/country.php?ISO=' + country_ISO
//             document.getElementById("fidoDate").innerHTML = fido;
//             document.getElementById("uucpDate").innerHTML = uucp;
//             document.getElementById("tcpDate").innerHTML = tcp_ip;
            
//            // put circle around DNS value
//            if (dns_sec == "TRUE"){
//                document.getElementById("dnsValueF").style.border = "none";
//                document.getElementById("dnsValueT").style.border = "thin solid #889095";
//            } else{
//                document.getElementById("dnsValueT").style.border = "none";
//                document.getElementById("dnsValueF").style.border = "thin solid #889095";
//            }


//            // set first email data if it exists
//            clearEmailPanel();
//            if (pingData[country_ISO] != undefined){
//                console.log(country_ISO);
//                $('#emailInner').css('display', "block");
//                $('#noEmail').css('display', "none");
               
//                // get email from contact name and email
//                var emailFrom = emailContact[pingData[country_ISO].From_code].Name;
//                emailFrom += " &lt;" +emailContact[pingData[country_ISO].From_code].Email +"&gt;"
               
//                // parse email TO list, if not empty, and get contact name and email
//                if (pingData[country_ISO].To_code != ""){
//                var emailToList = pingData[country_ISO].To_code.split(",");
//                emailToList = emailToList.map(val => " "+ emailContact[val].Name + " &lt;" + emailContact[val].Email +"&gt;");
//                } else {
//                    emailToList = ""
//                }
//                // parse email CC list, if not empty, and get contact name and email
//                if (pingData[country_ISO].CC != ""){
//                var emailCCList = pingData[country_ISO].CC.split(",");
//                emailCCList = emailCCList.map(val => " "+ emailContact[val].Name + " &lt;" + emailContact[val].Email +"&gt;");
//                }else {
//                    emailCCList = ""
//                }
               
//                // email body text if it exists
//                //var emailBody = (emailBodyData[country_ISO].text == undefined ? "undefined": "defined");
//                var emailBody = (typeof emailBodyData[country_ISO] === "undefined"
//                 ? "Email body": emailBodyData[country_ISO].text);
// //               var emailBody =  "Email Body";
               
//                // set email related spans 
//                document.getElementById("firstEmailLink").href = 'https://nsrc.org/db/lookup/report.php?' + pingData[country_ISO].URL
//                document.getElementById("firstEmailLink").innerHTML = '<span class="newWindow"></span>'
// //               document.getElementById("connectivityLink").innerHTML = 'connectivity page'
//                document.getElementById("firstEmailFrom").innerHTML = emailFrom;
//                document.getElementById("firstEmailCC").innerHTML = emailCCList;
//                document.getElementById("firstEmailTo").innerHTML = emailToList;
//                document.getElementById("firstEmailDate").innerHTML = pingData[country_ISO].Date;
//                document.getElementById("firstEmailSubject").innerHTML = pingData[country_ISO].Subject;
//                document.getElementById("firstEmailText").innerHTML = emailBody;
//            } else {
//                console.log("No email")
//                 // set email related spans 
//                document.getElementById("firstEmailLink").innerHTML = "";
// //               document.getElementById("firstConnectivity").href = "";
//                document.getElementById("firstEmailFrom").innerHTML = "";
//                document.getElementById("firstEmailTo").innerHTML = "";
//                document.getElementById("firstEmailCC").innerHTML = "";
//                document.getElementById("firstEmailDate").innerHTML ="";
//                document.getElementById("firstEmailSubject").innerHTML ="";
//                document.getElementById("firstEmailText").innerHTML = "";
               
// //               hide inner email 
//                $('#emailInner').css('display', "none");
//                $('#noEmail').css('display', "block");
//            }
//        }
//     }

//    labelLayer.on('featureOut', function(featureEvent) {
////        map.closePopup(popup); currentClickFeature = "";
//        
//    });

    // undersea cable lines SQL begin
    var sqlCables = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, slug, region, date, cablename FROM submarinecables_africa ORDER BY date ASC`
    /// undersea cable SQL end
    

    // new cable layer 
    var cablesData = new carto.source.SQL(sqlCables);
    var cablesAllStyle = new  carto.style.CartoCSS(`
      #layer {
        line-width: 1.5;
        line-color: ramp([region], (#ccc, #666, red), ("Africa-New", "Africa"), "=");
      }
    `);
      
    var cablesAllLayer = new carto.layer.Layer(cablesData, cablesAllStyle,{
      featureOverColumns: ['slug','cablename','date']
    });
    // end cable layer

    cablesDateSytyle =  new  carto.style.CartoCSS(`
      #layer[date='2010-07-01 00:00:00+00'] {
        line-width: 1.5;
        line-color: transparent;
      }
    `);

    var cablesDateLayer = new carto.layer.Layer(cablesData, cablesDateSytyle,{
      featureOverColumns: ['slug','cablename','date']
    });




//cable view
    var connectivityCables="";
    
    var cablesDataview = new carto.dataview.Category(cablesData, 'cablename', {
        	limit: 100 
            });
    client.addDataview(cablesDataview);
    cablesDataview.on('dataChanged', function(newData) {
        connectivityCables = newData.categories.map(function(category) {
            return category.name;
        }).sort();
    //	console.log(connectivityCountries);
    //	refreshActivityTypesWidget(activityTypes);
        connectivityCables.forEach(element => {
            if (element != ""){ // skip blank names
                var item = document.createElement("option");
                item.setAttribute("value", element);
                item.innerHTML = element;
                panel = document.getElementById('CableSelect')
                panel.appendChild(item); 
            }
        });
    });

    // add the new zoom control to the map
var zoomHome = new L.Control.zoomHome();
zoomHome.addTo(map);




        // custom zoom bar control that includes a Zoom Home function
L.Control.zoomHome = L.Control.extend({
  options: {
      position: 'topright',
      zoomInText: '<i class="fa fa-plus" style="line-height:1.65;"></i>',
      zoomInTitle: 'Zoom in',
      zoomOutText: '<i class="fa fa-minus" style="line-height:1.65;"></i>',
      zoomOutTitle: 'Zoom out',
      zoomHomeText: '<i class="fa fa-home" style="line-height:1.65;"></i>',
      zoomHomeTitle: 'Zoom home'
  },

  onAdd: function (map) {
      var controlName = 'gin-control-zoom',
          container = L.DomUtil.create('div', controlName + ' leaflet-bar'),
          options = this.options;

      this._zoomInButton = this._createButton(options.zoomInText, options.zoomInTitle,
      controlName + '-in', container, this._zoomIn);
      this._zoomHomeButton = this._createButton(options.zoomHomeText, options.zoomHomeTitle,
      controlName + '-home', container, this._zoomHome);
      this._zoomOutButton = this._createButton(options.zoomOutText, options.zoomOutTitle,
      controlName + '-out', container, this._zoomOut);

      this._updateDisabled();
      map.on('zoomend zoomlevelschange', this._updateDisabled, this);

      return container;
  },

  onRemove: function (map) {
      map.off('zoomend zoomlevelschange', this._updateDisabled, this);
  },

  _zoomIn: function (e) {
      this._map.zoomIn(e.shiftKey ? 3 : 1);
  },

  _zoomOut: function (e) {
      this._map.zoomOut(e.shiftKey ? 3 : 1);
  },

  _zoomHome: function (e) {
      map.setView([lat, lng], zoom);
  },

  _createButton: function (html, title, className, container, fn) {
      var link = L.DomUtil.create('a', 'className', container);
      link.innerHTML = html;
      link.href = '#';
      link.title = title;

      L.DomEvent.on(link, 'mousedown dblclick', L.DomEvent.stopPropagation)
          .on(link, 'click', L.DomEvent.stop)
          .on(link, 'click', fn, this)
          .on(link, 'click', this._refocusOnMap, this);

      return link;
  },

  _updateDisabled: function () {
      var map = this._map,
          className = 'leaflet-disabled';

      L.DomUtil.removeClass(this._zoomInButton, className);
      L.DomUtil.removeClass(this._zoomOutButton, className);

      if (map._zoom === map.getMinZoom()) {
          L.DomUtil.addClass(this._zoomOutButton, className);
      }
      if (map._zoom === map.getMaxZoom()) {
          L.DomUtil.addClass(this._zoomInButton, className);
      }
  }
});

// TO DO USE COUNT ON THE CABLE DATA TO SEE HOW MANY COUNTRIES OF OUR COUNTRIES EACHTOUCHES


    function populateCablePopup(featureEvent){
       var name = (typeof featureEvent.data.cablename === "undefined" ? "" : featureEvent.data.cablename);

       var popupContent = "<b>Name:</b> " + name
              + "<br><b> Slug:</b> " + featureEvent.data.slug 
              + "<br><b> RFS Date:</b> " + featureEvent.data.date.substring(0, 7);
        
         // e.g https://raw.githubusercontent.com/telegeography/www.submarinecablemap.com/master/web/public/api/v3/cable/ellalink.json
           $.getJSON({
               url:'https://raw.githubusercontent.com/telegeography/www.submarinecablemap.com/master/web/public/api/v3/cable/'+featureEvent.data.slug+'.json', 
               success: function(cableJSONData) {
                    // if success, load the JSON data and open the popup
                 var landingPointsList = cableJSONData['landing_points'].map(val => val.name ).join("; ");

    //             console.log(landingPointsList)
                   
                   document.getElementById("cableName").innerHTML = name;
                   document.getElementById("cableSlug").innerHTML = featureEvent.data.slug; 
                   document.getElementById("cableDate").innerHTML = featureEvent.data.date.substring(0, 7); 
                   document.getElementById("cableLen").innerHTML = cableJSONData.length;
                   document.getElementById("cableSup").innerHTML = cableJSONData.suppliers;
                   document.getElementById("cableURL").innerHTML = cableJSONData.url;
                   document.getElementById("cableURL").href = cableJSONData.url;
                   document.getElementById("cableLP").innerHTML = landingPointsList;
                   document.getElementById("cableOwner").innerHTML = cableJSONData.owners;
                   document.getElementById("wikiURL").innerHTML = wikiLinkData[name].wikiLink;
                   document.getElementById("wikiURL").href = wikiLinkData[name].wikiLink;

//                 popupContent +=
//                      + "<br> <b>Length:</b> " + cableJSONData.length
//                      + "<br> <b>Supplier(s):</b> " + cableJSONData.suppliers
//                      + "<br><br> <b>Landing points:</b> " + landingPointsList
//                      + "<br><br> <b>Owner(s):</b> " + cableJSONData.owners;
//
//                  popup.setContent(popupContent);
//                  popup.setLatLng(featureEvent.latLng);
//                  if (!popup.isOpen()){ 
//                        popup.openOn(map);
//                    }
//               },
//               error:function(){
//                   // if error, just open the popup
//                  popup.setContent(popupContent);
//                  popup.setLatLng(featureEvent.latLng);
//                  if (!popup.isOpen()){ 
//                        popup.openOn(map);
//                    }
//               }
               },
               error:function(){
//                   // if error, just open the popup
                  console.log("cable data error")
               }
           });
        
    };

    cablesDateLayer.on('featureOver', function(featureEvent) {
        populateCablePopup(featureEvent);
    });

    cablesDateLayer.on('featureOut', function(featureEvent){
        map.closePopup(popup);
    });

    cablesAllLayer.on('featureOver', function(featureEvent) {
        populateCablePopup(featureEvent)
    });
    
    cablesAllLayer.on('featureOut', function(featureEvent){
        map.closePopup(popup)
    });

    // end undersea cables
    client.addLayers([regionsLayer, oceanLayer, borderLayer]);
    client.getLeafletLayer().addTo(map);

    client2.addLayer(cablesDateLayer);
    client2.getLeafletLayer().addTo(map);


    // client3.addLayer(labelLayer);
    // client3.getLeafletLayer().addTo(map);

    function setUndersea(value){
      console.log("displaying: " + value + ", " + dateArray[value])

//      document.getElementById("playButton").disabled = true;
      // document.getElementById("fido").checked = false;
      // document.getElementById("uucp").checked = false;
      // document.getElementById("tcp").checked = false;
      currentLayers = client2.getLayers();

      try {    
        client2.removeLayers(currentLayers);  
        client.removeLayer(cablesAllLayer);   
      } catch {
          // hides error
      }


      client2.addLayer(cablesDateLayer)

      var pastDateStrings = '';
      var currentDateString = dateArray[value];

      var colorString = newCable_color;
      var j = value;

      while(j>0){
        colorString += ', grey';
        pastDateStrings += dateArray[j-1];
        // var colorString = '';
        j--
      }
      colorString += ', transparent';

      // if(j>0){

      //   pastDateStrings += dateArray[value-1];
      //   //client2.removeLayer(underseaOutlineLayers[fieldArray[value-1]]) // remove the last outlined layer
      // }

        // debugging
//      console.log("colorstring " + colorString)
//      console.log("currentDateString " + currentDateString)
//      console.log("pastDateStrings " + pastDateStrings)

      cablesDateSytyle.setContent( `
          #layer{
            line-width: ramp([date], (3.0,1.0), (`+ currentDateString +`), "=");
            line-color: ramp([date], (`+colorString+`), (`+ currentDateString +`, `+pastDateStrings+`), "=");
          }
          #layer::labels[date=`+currentDateString+`] {
          text-name: [cablename];
          text-face-name: 'DejaVu Sans Book';
          text-size: 14;
          text-fill: ` + newCable_color + `;
          text-halo-radius: 1.5;
          text-halo-fill: lighten(`+ newCable_color +`,40%);
          text-allow-overlap: false;
          text-placement: line;
          text-vertical-alignment: top;
          text-dy: -3;
          text-min-path-length: 2;
          text-min-distance: 10;
        }
      `);

              
      client2.addLayers(Object.values(underseaLayers).slice(0,value+1))
      client2.addLayer(underseaOutlineLayers[fieldArray[value]])
      
      //add label to DOM
      dateLabel = fieldArray[value].toUpperCase().split('_')
        
     // set title with current quarter
     document.getElementById("current_quarter").innerHTML = dateLabel[1]+' '+dateLabel[0];
      console.log(fieldArray[value]) 
    }

    var pausePlayback = false;
    
    function playUnderseaButton(){
        startVal = fieldArray.indexOf(dateSlider.noUiSlider.get())
        playUndersea(startVal)
    }
    
    function playUndersea(startVal){
        console.log("play")
        pausePlayback = false;
        i=startVal;
        
        var timer = setInterval(function () {
            console.log("loop" + i);
            if (pausePlayback == true) {
                clearInterval(timer);
                console.log('Pause');
                
            }
            if (pausePlayback == false) {
                console.log(i)
                console.log(fieldArray[i]) 
                dateSlider.noUiSlider.set(fieldArray[i])
            }
            i++;
            if(i==fieldArray.length) clearInterval(timer);
        }, 2500);
        
        
        
//        console.log(i)
//        while (pausePlayback == false && i<fieldArray.length){
//            setTimeout(function timer() {
//              console.log(i)
////              console.log(fieldArray[i]) 
////              dateSlider.noUiSlider.set(fieldArray[i])
//              i++;
//            }, i * 2500); 
//            
//        } 
    } 
        
    function pauseUndersea(){
        pausePlayback = true;
        console.log('Pause click');
        document.getElementById("playButton").disabled = false;
    }
        

    function removeLayers(){
        client2.removeLayer(cablesDateLayer);
        client2.addLayer([connectivityLayer]);
        document.getElementById("current_quarter").innerHTML = "";
        for (var i=0;i<fieldArray.length;i++){
              client2.removeLayers([underseaLayers[fieldArray[i]], underseaOutlineLayers[fieldArray[i]]])
          }
        document.getElementById("playButton").disabled = false;
    }
// REMOVE??
    // function setDNSSec(){
    //     if(document.getElementById("DNS").checked == true){
    //         // set map
    //         styleString = `#layer::labels{
    //             text-name: [aff_iso];
    //             text-face-name: "Lato Bold";
    //             text-fill: ramp([dnssec], (green, white), ("TRUE"), =);
    //         }` 
            
    //         // set legend
    //         // add legend values
    //         document.getElementById('dns_colon').style.display = "inline"
    //         document.getElementById('dnsValueT').style.display = "inline"
    //         document.getElementById('dnsValuePipe').style.display = "inline"
    //         document.getElementById('dnsValueF').style.display = "inline"

    //     } else {
    //         // set map
    //         styleString = `#layer::labels{
    //             text-name: [aff_iso];
    //             text-face-name: "Lato Bold";
    //             text-fill: white;
    //         }` 
    //         // remove legend values
    //         document.getElementById('dns_colon').style.display = "none"
    //         document.getElementById('dnsValueT').style.display = "none"
    //         document.getElementById('dnsValuePipe').style.display = "none"
    //         document.getElementById('dnsValueF').style.display = "none"
            
    //     }
        
    //     labelStyle.setContent(styleString);
// 
    //REMOVE?? }
//     function setConnectivity(){
//     var connectivityString = ''
    
//     // set label colors  (depends if each box is checked or not)
//            if (document.getElementById("fido").checked) {
//                 $('#fidoDate').css('color', "white");
//                 $('#fidoDate').css('background-color', FIDO_color);
//             } else {
//                 $('#fidoDate').css('color', "#747D82");
//                 $('#fidoDate').css('background-color', "transparent");

//             };
        
//             if (document.getElementById("tcp").checked) {
//                 $('#tcpDate').css('color', "white");
//                 $('#tcpDate').css('background-color', TCP_color);
// //                $('#tcpDate').css('color', TCP_color);
//             } else {
//                 $('#tcpDate').css('color', "#747D82");
//                 $('#tcpDate').css('background-color', "transparent");

//             };
//             if (document.getElementById("uucp").checked) {
//                 $('#uucpDate').css('color', "white");
//                 $('#uucpDate').css('background-color', UUCP_color);
//             } else {
//                 $('#uucpDate').css('color', "#747D82");
//                 $('#uucpDate').css('background-color', "transparent");
//             };
    
//     // set SVG legend colors (depends on which combo of boxes are checked)
//     if (document.querySelectorAll('input[name="source"]:checked').length > 0){
//      if (document.querySelectorAll('input[name="source"]:checked').length == 1){
//         if (document.getElementById("fido").checked == true){
//             d3.selectAll("#UUCP-area").style("fill", "transparent")
//             d3.selectAll("#FIDO-area").style("fill", FIDO_color)
//             d3.selectAll("#TCP-area").style("fill", "transparent")
//             d3.selectAll("#TU-area").style("fill", "transparent");
//             d3.selectAll("#FU-area").style("fill", "transparent");
//             d3.selectAll("#FT-area").style("fill", "transparent"); 
//             d3.selectAll("#all-area").style("fill", "transparent");
            
//             connectivityString = `#fido[fido != null ]  {   
//               polygon-fill:  ` + FIDO_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;
//             }`
//             //document.getElementById("legendImage").src='img/legend-F-01.svg'
//         } else if (document.getElementById("uucp").checked == true) {
//             d3.selectAll("#UUCP-area").style("fill", UUCP_color)
//             d3.selectAll("#FIDO-area").style("fill", "transparent")
//             d3.selectAll("#TCP-area").style("fill", "transparent")
//             d3.selectAll("#TU-area").style("fill", "transparent");
//             d3.selectAll("#FU-area").style("fill", "transparent");
//             d3.selectAll("#FT-area").style("fill", "transparent"); 
//             d3.selectAll("#all-area").style("fill", "transparent");
//             connectivityString = `
//             #uucp[uucp != null ]  {   
//               polygon-fill:  ` + UUCP_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;
//               }`
//             //document.getElementById("legendImage").src='img/legend-U-01.svg'
//         } else if (document.getElementById("tcp").checked == true){
//             connectivityString = `
//             [tcp_ip != null ] #layer {   
//               polygon-fill:  ` + TCP_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;
//             }`
            
//             d3.selectAll("#UUCP-area").style("fill", "transparent")
//             d3.selectAll("#FIDO-area").style("fill", "transparent")
//             d3.selectAll("#TCP-area").style("fill", TCP_color) 
//             d3.selectAll("#TU-area").style("fill", "transparent");
//             d3.selectAll("#FU-area").style("fill", "transparent");
//             d3.selectAll("#FT-area").style("fill", "transparent"); 
//             d3.selectAll("#all-area").style("fill", "transparent"); //document.getElementById("legendImage").src='img/legend-T-01.svg'
//         }
//      } else if(document.querySelectorAll('input[name="source"]:checked').length == 3){
//          // UUCP AND TCP
//             d3.selectAll("#UUCP-area").style("fill", UUCP_color);
//             d3.selectAll("#FIDO-area").style("fill", FIDO_color);
//             d3.selectAll("#TCP-area").style("fill", TCP_color);
//             d3.selectAll("#TU-area").style("fill", TU_color);
//             d3.selectAll("#FU-area").style("fill", FU_color);
//             d3.selectAll("#FT-area").style("fill", FT_color);
//             d3.selectAll("#all-area").style("fill", all_color); 
//          // add selector for all three
//          connectivityString = ` #all[fido != null][ tcp_ip != null][uucp != null ]{   
//               polygon-fill: `+ all_color +`;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//         #uucp_tcp[fido = null][uucp != null][ tcp_ip != null]  {   
//               polygon-fill: ` + TU_color +`;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//         #fido_tcp[fido != null][uucp = null][ tcp_ip != null]  {   
//               polygon-fill: ` + FT_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
            
//         #tcp[tcp_ip != null ][fido = null][uucp = null ]{   
//               polygon-fill:  ` + TCP_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//         #tcp[tcp_ip = null ][fido != null][uucp = null ]{   
//               polygon-fill:  ` + FIDO_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }`
//          // document.getElementById("legendImage").src='img/legend-01.svg'
//      } else if(document.querySelectorAll('input[name="source"]:checked').length >1){
//         // add cases for combos of two
         
//          // FIDO and TCP
//          if (document.getElementById("fido").checked == true && document.getElementById("tcp").checked == true){
//             d3.selectAll("#UUCP-area").style("fill", "transparent");
//              d3.selectAll("#UUCP-area").attr("title", "UUCP color");
//             d3.selectAll("#FIDO-area").style("fill", FIDO_color);
//             d3.selectAll("#TCP-area").style("fill", TCP_color);
//             d3.selectAll("#TU-area").style("fill", "transparent");
//             d3.selectAll("#FU-area").style("fill", "transparent");
//             d3.selectAll("#FT-area").style("fill", FT_color);
//             d3.selectAll("#all-area").style("fill", "transparent");
//             connectivityString += `#fido_tcp[fido != null][ tcp_ip != null]  {   
//               polygon-fill: `+ FT_color+` ;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//             #fido[fido != null][ tcp_ip = null]  {   
//               polygon-fill:  ` + FIDO_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//             #tcp[fido = null][ tcp_ip != null]  {   
//               polygon-fill:  ` + TCP_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }`
            
//              document.getElementById("legendImage").src='img/legend-FT-01.svg'
//         } else if(document.getElementById("uucp").checked == true && document.getElementById("tcp").checked == true){
//             // UUCP AND TCP
//             d3.selectAll("#UUCP-area").style("fill", UUCP_color);
//             d3.selectAll("#FIDO-area").style("fill", "transparent");
//             d3.selectAll("#TCP-area").style("fill", TCP_color);
//             d3.selectAll("#TU-area").style("fill", TU_color);
//             d3.selectAll("#FU-area").style("fill", "transparent");
//             d3.selectAll("#FT-area").style("fill", "transparent"); d3.selectAll("#all-area").style("fill", "transparent");
            
//             connectivityString = `#uucp_tcp[uucp != null][ tcp_ip != null]  {   
//               polygon-fill: ` + TU_color+ `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//             #uucp[uucp != null][ tcp_ip = null]  {   
//               polygon-fill:  ` + UUCP_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }
//             #tcp[uucp = null][ tcp_ip != null]  {   
//               polygon-fill:  ` + TCP_color + `;
//               polygon-opacity: 1;
//               line-width: 1.5;
//               line-color: #FFF;

//             }`
// //            document.getElementById("legendImage").src='img/legend-TU-01.svg'
//         }  else if 
//             // UUCP and FIDO
//             (document.getElementById("uucp").checked == true && document.getElementById("fido").checked == true){
//                 d3.selectAll("#UUCP-area").style("fill", UUCP_color);
//                 d3.selectAll("#FIDO-area").style("fill", FIDO_color);
//                 d3.selectAll("#TCP-area").style("fill", "transparent");
//                 d3.selectAll("#TU-area").style("fill", "transparent");
//                 d3.selectAll("#FU-area").style("fill", FU_color);
//                 d3.selectAll("#FT-area").style("fill", "transparent"); d3.selectAll("#all-area").style("fill", "transparent");
//                 connectivityString = `#uucp_fido[uucp != null][ fido != null]  {   
//                   polygon-fill:` + FU_color + `;
//                   polygon-opacity: 1;
//                   line-width: 1.5;
//                   line-color: #FFF;
    
//                 }
//                 #uucp[uucp != null][ fido = null]  {   
//                   polygon-fill:  ` + UUCP_color + `;
//                   polygon-opacity: 1;
//                   line-width: 1.5;
//                   line-color: #FFF;
    
//                 }
//                 #tcp[uucp = null][ fido != null]  {   
//                   polygon-fill:  ` + FIDO_color + `;
//                   polygon-opacity: 1;
//                   line-width: 1.5;
//                   line-color: #FFF;
    
//                 }`
// //                document.getElementById("legendImage").src='img/legend-FU-01.svg'
//             }
        
    
//         } // end 2 checkboxes
//     }else {
//          connectivityString = `
//             #layer {   
//               polygon-fill:  transparent;
//             }`
// //          document.getElementById("legendImage").src='img/legend-01.svg'   
//          // UUCP AND TCP
//             d3.selectAll("#UUCP-area").style("fill", UUCP_color);
//             d3.selectAll("#FIDO-area").style("fill", FIDO_color);
//             d3.selectAll("#TCP-area").style("fill", TCP_color);
//             d3.selectAll("#TU-area").style("fill", TU_color);
//             d3.selectAll("#FU-area").style("fill", FU_color);
//             d3.selectAll("#FT-area").style("fill", FT_color);
//             d3.selectAll("#all-area").style("fill", all_color);

//     }
//     connectivityStyle.setContent(connectivityString);  
// }

        
    // *** Tool toggle *** //
    function toggleTools(){
        if (document.getElementById('timelineDisplay').checked == true){
            // cable time history view
            // document.getElementById('timeTools').style.display = "inline-block"
            // document.getElementById('connectivityTools').style.display = "none"
            // document.getElementById('firstEmails').style.display = "none"
            // document.getElementById('cableInfo').style.display = "block"
            // document.getElementById('countryAndConnectivityPopup').style.display = "none"
            // document.getElementById('mapTitle').innerHTML = "Africa Undersea Cable History"
            
            // Set labels white
            styleString = `#layer::labels{
                text-name: [aff_iso];
                text-face-name: "Lato Bold";
                text-fill: white;
            }` 
            labelStyle.setContent(styleString);
            
             currentLayers = client2.getLayers();
            try {    
                client2.removeLayers(currentLayers);  
//                client.removeLayer(cablesAllLayer);   
            } catch {
            // hides error
            }
                
            client2.addLayer(cablesDateLayer)
             
            dateSlider.noUiSlider.set(fieldArray[0]) // SET INITIAL VALUE
          }
//         } else {
//             // connectivity protocol history view
//         document.getElementById('connectivityTools').style.display = "block"
//             document.getElementById('timeTools').style.display = "none"
//             document.getElementById('mapTitle').innerHTML = "Stepping Stones to the Internet in Africa"
//             document.getElementById('current_quarter').innerHTML = ""
//             document.getElementById('firstEmails').style.display = "block"
//             document.getElementById('cableInfo').style.display = "none"
//             document.getElementById('countryAndConnectivityPopup').style.display = "block"
//             //Set labels white and green again
//             setDNSSec();
      
//             currentLayers = client2.getLayers();
//             try {    
//                 client2.removeLayers(currentLayers);  
// //                client.removeLayer(cablesAllLayer);   
//             } catch {
//             // hides error
//             }
//             client2.addLayer(connectivityLayer)
//         }
    } 
        
    // *** End Tool toggle *** //
        


    // *** TIME SLDIER ***

  function timestamp(str){
    return new Date(str).getTime();
  }
  var date = new Date();

  var dateSlider = document.getElementById('dateSlider');
  noUiSlider.create(dateSlider, {
      start: [0.0],
      tooltips: [true],
      orientation: 'vertical',
      step: 1,
      range: {
        'min': 0,
        'max': fieldArray.length-1
      },
      pips: {
        mode: 'positions',
        values: fieldArray,
        density: 6
      },
      format: { //integer values only
          //'from' the formatted value.
          // Receives a string, should return a number.
          from: function(value) {
              value = value.toLowerCase().replace(' ','_')
              return fieldArray.indexOf(value)
          },
          // 'to' the formatted value. Receives a number.
          to: function(value) {
              value = fieldArray[parseInt(value)].replace('_', ' ');
              return value.toUpperCase()
          }
      }
  });


  dateSlider.noUiSlider.on('set',function(values, handle){
      // console.log(values[0])
      console.log("slide index: " + fieldArray.indexOf(values[0].toLowerCase().replace(' ', '_')));
      console.log("slide value: " + fieldArray[0]);
      setUndersea(fieldArray.indexOf(values[0].toLowerCase().replace(' ', '_')))
    });

  // *** END TIME SLIDER ***
            

  // REMOVE??
 // legend SVG
            
  // ** INSERT CHART SVG ** //
//   d3.text("https://pages.uoregon.edu/infographics/dev/NSRC/AfricaConnectivity/img/legend-01.svg", function(error, externalSVGText) {
//          if (error) {console.log(error); return;}

//         document.getElementById('legendImage').innerHTML=externalSVGText;
    
//         d3.selectAll("#ALL-text").style("fill", "white");
//         d3.selectAll("#FIDO-text").style("fill", FIDO_color);
//         d3.selectAll("#UUCP-text").style("fill", UUCP_color);
//         d3.selectAll("#TCP-text").style("fill", TCP_color);
//         d3.selectAll("#TU-text").style("fill", TU_color);
//         d3.selectAll("#FU-text").style("fill", FU_color);
//         d3.selectAll("#FT-text").style("fill", FT_color);
//         d3.selectAll("#FIDO-area").style("fill", "transparent");
//         d3.selectAll("#UUCP-area").style("fill", "transparent");
//         d3.selectAll("#TCP-area").style("fill", TCP_color); 
//         d3.selectAll("#TU-area").style("fill", "transparent");
//         d3.selectAll("#FU-area").style("fill", "transparent");
//         d3.selectAll("#FT-area").style("fill", "transparent");
//         d3.selectAll("#all-area").style("fill", "transparent");
// });
      
//        for (val in emailBodyData){
//        // add item to list /* added */
//          var item = document.createElement("option");
//          item.setAttribute("value", val);
//          item.innerHTML = val;
////          list.appendChild(item);
//          panel = document.getElementById('CableSelect')
//          panel.appendChild(item); 
//        }