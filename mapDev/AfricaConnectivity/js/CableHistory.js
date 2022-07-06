  // colors for maps
      const region_color = '#BBB'
      const underseaConnectivity_color = '#98328c';
      const newCable_color = '#e4b45e'
        
        
      const map = L.map('map', {
        zoomControl: false
      }).setView([2.0, 14.0], 3.5);
      map.scrollWheelZoom.disable();

      const map2 = L.map('map2', {
        zoomControl: false
      }).setView([2.0, 14.0], 3.5);
      map2.scrollWheelZoom.disable();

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

    var client4 = new carto.Client({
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

    
    function cleanInfoPanel(){
      // Needs more code to clear all the info in info panel
      // Not currently called in JS, available if we want to clear later
      $('.colon').css('display', "none");
    }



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

    // add layers to maps
    // client 1-2 for map 1, client 3-4 for map 2
    client.addLayers([regionsLayer, oceanLayer, borderLayer]);
    client.getLeafletLayer().addTo(map);
    // client.getLeafletLayer().addTo(map2);

    client2.addLayer(cablesDateLayer);
    client2.getLeafletLayer().addTo(map);
    // client2.getLeafletLayer().addTo(map2);
    
    client3.addLayers([regionsLayer, oceanLayer, borderLayer]);
    // client2.getLeafletLayer().addTo(map);
    client3.getLeafletLayer().addTo(map2);
    
    client4.addLayer(cablesDateLayer);
    // client4.getLeafletLayer().addTo(map);
    client4.getLeafletLayer().addTo(map2);

    // client5.addLayer(labelLayer);
    // client5.getLeafletLayer().addTo(map);
    // client3.getLeafletLayer().addTo(map2);


//*** FUNCTIONS ****/

    function setUndersea(value,thisMap){
      console.log("slider "+ thisMap)
      console.log("displaying: " + value + ", " + dateArray[value])

//      document.getElementById("playButton").disabled = true;
      // document.getElementById("fido").checked = false;
      // document.getElementById("uucp").checked = false;
      // document.getElementById("tcp").checked = false;
      
      // currentLayers = client2.getLayers();
      if (thisMap == 1){
        // Gettting the date layer in the map
        currentLayers = client2.getLayers()
        try {    
          client2.removeLayers(currentLayers);  
          client.removeLayer(cablesAllLayer);   
        } catch {
            // hides error
        }
      }

      else if (thisMap == 2){
        // Gettting the date layer in the map          
        currentLayers = client4.getLayers()
        try {    
          client4.removeLayers(currentLayers);  
          client3.removeLayer(cablesAllLayer);   
        } catch {
            // hides error
        }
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
      // document.getElementById("current_quarter").innerHTML = dateLabel[1]+' '+dateLabel[0];
      console.log(fieldArray[value]) 

      // set title for current quarter (map2)
      // document.getElementById("current_quarter2").innerHTML = dateLabel[1]+' '+dateLabel[0];
      // console.log(fieldArray[value]) 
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

    // remove layer for map2
  //   function removeLayers(){
  //     client3.removeLayer(cablesDateLayer);
  //     client3.addLayer([connectivityLayer]);
  //     document.getElementById("current_quarter2").innerHTML = "";
  //     for (var i=0;i<fieldArray.length;i++){
  //           client3.removeLayers([underseaLayers[fieldArray[i]], underseaOutlineLayers[fieldArray[i]]])
  //       }
  //     document.getElementById("playButton").disabled = false;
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
            
            // if else statement (similar to function setUndersea)

            currentLayers = client2.getLayers();

            // if (thisMap == 1){
            //   // currentLayers = client.getLayers()
            //   currentLayers = client2.getLayers()
            // }
      
            // else if (thisMap == 2){
            //     // currentLayers = client3.getLayers()
            //     currentLayers = client4.getLayers()
            // }
            
            try {    
                client2.removeLayers(currentLayers);  
//                client.removeLayer(cablesAllLayer);   
            } catch {
            // hides error
            }
                
            client2.addLayer(cablesDateLayer)
            dateSlider.noUiSlider.set(fieldArray[0]) // SET INITIAL VALUE
          }
    } 
        
    // *** End Tool toggle *** //
        


    // *** TIME SLDIER ***

  function timestamp(str){
    return new Date(str).getTime();
  }
  var date = new Date();

  // slider for map 1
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



  // get slider label value, look up and find value index in data array, run setUndersea on index value (slider 1)
  dateSlider.noUiSlider.on('set',function(values, handle){
      // console.log(values[0])
      console.log("slide index: " + fieldArray.indexOf(values[0].toLowerCase().replace(' ', '_')));
      console.log("slide value: " + values[0]);
      setUndersea(fieldArray.indexOf(values[0].toLowerCase().replace(' ', '_')),1)
    });

  // *** END TIME SLIDER ***

  // slider for map 2
  var date2 = new Date();

  var dateSlider2 = document.getElementById('dateSlider2');
  noUiSlider.create(dateSlider2, {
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

  // get slider label value, look up and find value index in data array, run setUndersea on index value  
  dateSlider2.noUiSlider.on('set',function(values, handle){
      // console.log(values[0])
      console.log("slide index: " + fieldArray.indexOf(values[0].toLowerCase().replace(' ', '_')));
      console.log("slide value: " + values[0]);
      setUndersea(fieldArray.indexOf(values[0].toLowerCase().replace(' ', '_')),2)
    });

  // *** END TIME SLIDER 2 ***