var takeScreenShot = function(fileType) {
      console.log('taking screenshot')

      // create legend on the fly
      document.getElementById("map").classList.add("mapScreenshot"); // make the map div transparent 
      L = document.getElementById("screenshotLegend")
      regions = ''
      if(regionSelectionList.length == 0){
        regions = "All regions"
      }
      else if(regionSelectionList.length != 0){
        for(regionSpace in regionSelectionList){
          console.log(regionSpace)
          regions += '-' + regionSelectionList[regionSpace] + '-'
        }
      }

      if(calEndDate == null){
        L.innerHTML = "<center><h4>NSRC Internet Development and Deployment</h4></center>" + "After " + calStartDate +"<br><h6><b>Region Filters:</b></h6>"+ regions +"<h6><b>Activity Filters:</b></h6>" 
      }
      else{
        L.innerHTML = "<center><h4>NSRC Internet Development and Deployment</h4></center>" + calStartDate + " to " + calEndDate +"<br><h6><b>Region Filters:</b></h6>"+ regions +"<h6><b>Activity Filters:</b></h6>" 
      }
      
      for (a in getActivityColor) {
        if (typeSelectionList.includes(a) || typeSelectionList.length == 0) {
          // L.innerHTML +=
          //     '<i style="background-color:' + getActivityColor[a] + ';"></i> ' + a+'<br>';
          // }
          L.innerHTML +=
            '<i style="color:' + getActivityColor[a] + ';" class="fas fa-circle fa-sm"></i> ' + a+'<br>';
        }
      }

      // original html2canvas call
      html2canvas(document.getElementById("map"), {
          useCORS: true,
          scale: window.devicePixelRatio || 1,
          onrendered: function (canvas) { 
              var tempcanvas=document.createElement('canvas');
            var mapCanvas = map.getCanvas();
            tempcanvas.width=mapCanvas.width;
            tempcanvas.height=mapCanvas.height;
              var context=tempcanvas.getContext('2d');

              context.fillStyle = "white";
              context.fillRect(0, 0, tempcanvas.width, tempcanvas.height); // give the canvas a background
                         
            context.drawImage(mapCanvas,0,0) // draw the mapbox map's canvas
            context.drawImage(canvas, 0,0, canvas.width, canvas.height, 0, 0, tempcanvas.width, tempcanvas.height); // draw the parent divs to the canvas
              var link = $('#download').get(0);
	            link.href=tempcanvas.toDataURL('image/png');   //function blocks CORS

              // link.href=map.getCanvas().toDataURL() // displays the map alone, no background or legend
              if (fileType == 'png') {
	              link.download = 'NSRCmap.png';
	              link.click();
          	  }
          	  else {
    				    var pdf = new jsPDF({
                  orientation: 'landscape',
                  unit: 'px',
                  format: [tempcanvas.width/1.7, tempcanvas.height/1.7]
                })
	      			  pdf.addImage(link.href, 'PNG', 0, 0, tempcanvas.width/1.7, tempcanvas.height/1.7);
      				  pdf.save("NSRCmap.pdf");
          	  }
          }
      });
      
   // reset legend etc
    document.getElementById("map").classList.remove("mapScreenshot"); // make the map div transparent 
    L = document.getElementById("screenshotLegend")
    L.innerHTML='';
  } // end of takescreenshot()

    $(function(){
      if ($(window).width() <= 769) { $('.toggle-side').show(); $('#sidebar').hide();}
    
    $('.toggle-side').on('click',function(){    
          $('#sidebar').show();
          $('.toggle-side').hide();
    })
    $('.close-side').on('click',function(){   
          $('#sidebar').hide();
          $('.toggle-side').show();
    })
  })

  $(window).on('resize', function(){
      var win = $(this); //this = window
      if (win.width() >= 769) { $('.toggle-side').hide(); $('#sidebar').show(); }
      if (win.width() <= 768) { $('.toggle-side').show(); $('#sidebar').hide(); }
  });

    // activity colors lookup function used for the popups
    const getActivityColor = {
      "Workshop": '#194B91',
      "Assist with infrastructure" : '#3A9F1D',
      "Technical conference" : '#F1A400',
      "Presentation or Tutorial" : '#7F1919' 
    }; //#3e393b grey
    //activity colors array. used by both the chart and the map.
    var activityColors = [getActivityColor["Workshop"], getActivityColor["Assist with infrastructure"], getActivityColor["Presentation or Tutorial"], getActivityColor["Technical conference"] ];
    
    //region colors used for map labels (darker shades) 
    var regionLabelColors = ['#C3ACBA', '#f8c398', '#f0a491', '#edce83', '#edce83', '#a09c57', '#8AC9C1', '#a09c57', 'transparent']
    
    // Regions colors for HighChart
    var regionsColors = ['#C3ACBA', '#b3ae81', '#8AC9C1', '#EFD492', '#F9CCA8', '#F4BDAF', '#68855C', '#B5CB9E', '#A06177']

    const  getRegionColor = {
      "Africa": '#C3ACBA',
      "Asia/Australia/Pacific" : '#bbb794',
      "North America" : '#8AC9C1' ,
      "Latin America/Caribbean islands": '#EFD492' ,
      "Europe" : '#F9CCA8',
      "Middle East" : '#f2b1a0'
    };

    // Highcharts code
    var typeSelectionList = [];
    var regionSelectionList = [];
    

    var sqlActivities1 = $('#sql_template1').html();
    var sqlActivities2 = $('#sql_template2').html();
    var sqlActivities = sqlActivities1 + sqlActivities2;
      
     //** BOUNDS **// 
     // bounds example: https://bl.ocks.org/ivanmalagon/4c6607df493cca652624e094568593ec  from https://gis.stackexchange.com/questions/274352/fitting-bounds-with-carto-js
     var apiKey= 'Uz1nqPBWCQVSAD_NrX23Lw';
     var username= 'infographics';

      

    var previousPoint = null;
    
  // initialize activity type and regions charts with no data
  var activityTypesChart =  Highcharts.chart( {
        chart: {
            reflow:false,
            renderTo:'activityTypesChart',
            type: 'bar',
            height: 170,
            width: 280,
            spacingBottom: 0,
            // spacingTop: 0,
            fontFamily: 'Lato',
            backgroundColor: 'rgba(255, 250, 240, 0)',

        },
        title: {
            text: null
        },
        xAxis: {
          type: 'category',
          title: {
            text: null
          },
          labels: {
            "overflow": "justify",
          }
        },
        yAxis: {
          min: 0,
          title: {
            text: null
          },
        },
        tooltip: {
          enabled: true,
          formatter: function () {
            return 'Click to filter. Use SHIFT to select multiple.'
          },
          borderWidth: 0,// removes outline
          shadow: false, // removes shadow
          padding: 2     // reduce padding inside tooltip
        },
        plotOptions: {
          bar: {
            colorByPoint: true, // allows bars to be unique colors
            allowPointSelect: true,
            pointPadding: 0 //wider bars
            //groupPadding: 0 //widest bard touch
          },
          series: {
          point: {
           events: {
            click: function(e) {
              $('#keyword').val(''); //replace string in search box

              if (e.shiftKey || e.ctrlKey) {//Shift-Click       
                  // check if it was already selected.
                  var index = typeSelectionList.indexOf(this.name);
                  if (index !== -1){
                    // if it was already selected, remove it from the selection
                    typeSelectionList.splice(index, 1);
                  } else {// otherwise add to list
                          typeSelectionList.push(this.name);
                    }
              } else {//  regular click
                  //check if any are already selected
                  if (typeSelectionList.length > 1) {
                      //if more than one was selected, high charts treats this click as a clear/reset
                      typeSelectionList=[];
                      
                      //DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
//                      if(navigator.userAgent.indexOf("Firefox") == -1 ) {

                      var series = this.series;
                      for (var i=0; i < series.data.length; i++) {
                        var point = series.data[i];
                        point.update({color: getActivityColor[point.name]}); // else get color                        
                      }
//                    }
                  } else {
                      // one or none were selected, add the new one to the list
                      var index = typeSelectionList.indexOf(this.name);
                      if (index !== -1){
                        // if it was already selected, remove it from the selection
                        typeSelectionList = [];
                        
                        //DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
//                        if(navigator.userAgent.indexOf("Firefox") == -1 ) {
                        var series = this.series;
                        for (var i=0; i < series.data.length; i++) {
                          var point = series.data[i];
                          point.update({color: getActivityColor[point.name]}); // else get color                        
                        }
//                      } 
                      } else {
                        // if it wasn't, it is the new selection
                        typeSelectionList=[this.name];
                      }
                  }
              }
              //DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
//              if(navigator.userAgent.indexOf("Firefox") == -1 ) {
              if (typeSelectionList.length > 0) {
              //GREY OUT COLORS OF NON SELECTED BARS
              var series = this.series;
              for (var i=0; i < series.data.length; i++) {
                var point = series.data[i];
                if (!typeSelectionList.includes(point.name)) { // if not selected
                  point.update({color: '#CCCCCC'}); // make grey
                }else{
                  point.update({color: getActivityColor[point.name]}); // else get color
//                  console.log("clicked on" + point.name)
                }
              }
          }
//          }
            //console.log(typeSelectionList); // print the full list
            if (mapLoaded) runLayerQuery();

          }
        }
      }
        }

        },
        credits: {
          enabled: false
        },
        legend: {
          enabled: false
        },
        series: [{
          data: null,
          cursor: 'pointer',
          allowPointSelect:false, 
          colors: activityColors, //colors for bar chart
          dataLabels: {
              enabled: true,
              color: '#666666',
  //            backgroundColor:'red',
              style: {
                      "textOutline": "1.25px floralwhite",
                  }
          }
        }],
        exporting: {
          enabled: false
        }
    });

  var regionsChart =  Highcharts.chart( 'regionsChart', {
      chart: {
        reflow: false,
        renderTo:'regionsChart',
        type: 'bar',
        height: 210,
        spacingBottom: 0,
        fontFamily: 'Lato',
        spacingLeft: 0,
        backgroundColor: 'rgba(255, 255, 255, 0)',
      },
      title: {
        text: null
      },
      xAxis: {
        type: "category",
        title: {
          text: null
        },
        labels: {
          style: {
            textOverflow: 'none'
          }
        }
      },
      yAxis: {
        min: 0,
        title: {
          text: null
        }
      },
      tooltip: {
        enabled: true,
        formatter: function () {
          return 'Click to filter. Use SHIFT to select multiple.'
        },
        borderWidth: 0,// removes outline
        shadow: false, // removes shadow
        padding: 2     // reduce padding inside tooltip
      },
      plotOptions: { 
        bar: {
          colorByPoint: true, // allows bars to be unique colors
          allowPointSelect: true,
          dataLabels: {
            enabled: true
          },
          pointPadding: 0 //wider bars
        },
        series: {
            point: {
              events: {
              click: function(e) {
                $('#keyword').val(''); //replace string in search box
                  if (e.shiftKey || e.ctrlKey) {//Shift-Click       
                    // check if it was already selected.
              var index = regionSelectionList.indexOf(this.name);
              if (index !== -1){
                // if it was already selected, remove it from the selection
                regionSelectionList.splice(index, 1);
              } else {// otherwise add to list
                      regionSelectionList.push(this.name);
                    }
            } else {//  regular click
              //check if any are already selected
              if (regionSelectionList.length > 1){
                //if more than one, high charts treats this as a clear/reset
                regionSelectionList=[];
                
                //DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
//                if(navigator.userAgent.indexOf("Firefox") == -1 ) {
                var series = this.series;
                for (var i=0; i < series.data.length; i++) {
                  var point = series.data[i];
                  point.update({color: getRegionColor[point.name]}); // other get color
                }
//              }
              } else {
                // one or none are selected
                var index = regionSelectionList.indexOf(this.name);
                if (index !== -1){
                  // if it was already selected, remove it from the selection
                  regionSelectionList.splice(index, 1);
                  
                  //DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
//                  if(navigator.userAgent.indexOf("Firefox") == -1 ) {
                  var series = this.series;
                  for (var i=0; i < series.data.length; i++) {
                    var point = series.data[i];
                    point.update({color: getRegionColor[point.name]}); // other get color
                  }
//                }
                } else {
                  // if it wasn't, it is the new selection
                  regionSelectionList=[this.name];
                }
          }
        }
        //DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
//        if(navigator.userAgent.indexOf("Firefox") == -1 ) {
        // FOR GREYING OUT NON SELECTED BARs
        if (regionSelectionList.length > 0) {
          var series = this.series;
          for (var i=0; i < series.data.length; i++) {
            var point = series.data[i];
            if (!regionSelectionList.includes(point.name)) { // if not selected
              point.update({color: '#CCCCCC'}); // make grey
            }else{
              point.update({color: getRegionColor[point.name]}); // other get color
            }
          }
        }
//        }
        //console.log(typeSelectionList);
        if (mapLoaded) runLayerQuery();
        }
        }
      },
      dataLabels: {
          enabled: true,
          color: '#666666'
      }
        }
      },
      credits: {
        enabled: false
      },
      legend: {
        enabled: false
      },
      series: [{
        data: null,
        cursor: 'pointer',
        allowPointSelect:false, 
        colors: regionsColors //colors for bar chart
      }],
      exporting: {
        enabled: false
      }
    });
      
  // home extent  
  var lat = 0;
  var lng = -40;
  var zoom = 2;
  if (L.Browser.mobile){
      var lng = 0;
      zoom = 0;
  }
      
  var customOptions =
        {
            autoClose: false,
            className : 'welcomePopup'
        }

	mapboxgl.accessToken = 'pk.eyJ1IjoiaW5mb2dyYXBoaWNzIiwiYSI6ImNqaTR0eHhnODBjeTUzdmx0N3U2dWU5NW8ifQ.fVbTCmIrqILIzv5QGtVJ2Q';
  var styleLink = 'mapbox://styles/infographics/cm7jn5ugd006g01t2gywg8h46' // AKA NSRC Activity Map

  var map = new mapboxgl.Map({
    container: 'map', // container ID aka "div = "map"
    style: styleLink, // style URL
    projection: "naturalEarth",
    attributionControl: false,
    zoom: 1, // starting zoom
    dragRotate: false,
    preserveDrawingBuffer: true,
});


 
  function openInfo(){
    var infoPanel = document.getElementById("helpPanel")
    if (infoPanel.style.display == "block"){
      infoPanel.style.display = "none"
    }
    else{
      infoPanel.style.display = "block"
    }
  }

  function hideInfo(){
    document.getElementById("helpPanel").style.display = "none"
  }

  var activityCountList 
  var regionCountList

  var dataSourceLink = 'https://nsrc.org/mapdata/nsrc_activities.json'     
  $.getJSON(dataSourceLink, function(data){
      activityDataJSON = data
  })


  console.log('maps')
  // load the data points using its geoJSON
  map.on('load', () => { 

    map.addControl(new mapboxgl.AttributionControl({
        customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '            
    }));
    map.addControl(new mapboxgl.NavigationControl({
      showCompass: false
    }), 'top-right')


    var attribution = document.querySelector('.mapboxgl-ctrl-attrib')
    attribution.id = 'tesatgsd'
    attribution.classList.add('legend')

    // two places for the data to be! look at highcharts
    map.addSource('nsrcInfo', {
        type: 'geojson',
        data: dataSourceLink,
      });
      
    map.addLayer({
        'id': 'nsrc-info',
        'type': 'circle',
        'source': 'nsrcInfo',
        'paint': {
          'circle-radius': [
            'interpolate', ['linear'], ['zoom'],
              1, 4, 
              8, 10
          ],
          'circle-stroke-width': .5,
          'circle-stroke-color': 'white',
          // 'circle-translate': [0, -20], // use this for chip stacking? Data-driven aka 10*"location_count"
          'circle-color': [
            'match',
            ['get', 'activity_group'],
            "Workshop", '#194B91',
            "Assist with infrastructure", '#3A9F1D',
            "Technical conference", '#F1A400',
            "Presentation or Tutorial", '#7F1919',
            '#3e393b'
          ]
        },
        // 'layout': {
        //   'circle-sort-key': ['get', 'event_id'] 
        // }
    })

    const popup = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false
    });

    // hover functionality for activity dots  (Mapbox)
    map.on('mouseover', 'nsrc-info', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        console.log('data=', e.features[0].properties)

        const coordinates = e.features[0].geometry.coordinates.slice();
        // console.log("coodrinates Long/Lat =", coordinates);

        // variables for popup
        var popupTitle = e.features[0].properties.activity_group;
        var markerColor = getActivityColor[popupTitle]
        var popupActivity = e.features[0].properties.activity;
        var popupDates = e.features[0].properties.start_date_string + " to " + e.features[0].properties.end_date_string
        var popupLocation = e.features[0].properties.city + ", " + e.features[0].properties.country

        popup.setLngLat(coordinates).setHTML(`<p style="font-size:20px; color:${markerColor}">${popupTitle}</p> <p style="margin: 0px">${popupActivity}</p> <p style="margin: 0px">${popupDates}<br> ${popupLocation}</p>`).addTo(map);
    });

    map.on('mouseleave', 'nsrc-info', () => {
        map.getCanvas().style.cursor = 'default';
        popup.remove();
    });
    mapLoaded = true;
    runLayerQuery();
}); // END map.load()


    
    // map initialization, set limits if NOT on mobile
    if (!L.Browser.mobile){
        // map.setMaxBounds([
        //      [-225, -90],
        //     [225, 70]
        //     ]);
        
        map.setMinZoom(0);
        map.setMaxZoom(8);
    }

    function refreshRegionsWidget(regionsVar) {
      // console.log(regionsVar)
      regionsChart.series[0].setData(regionsVar, true);

      var chartData = regionsChart.series[0].data
      chartData.forEach(region => {
        // console.log(region)
        region.update({
          color: getRegionColor[region.name]
        }); // other get color
      })
    };

    function refreshActivityTypesWidget(activityTypes) {
      // console.log(activityTypes);
      activityTypesChart.series[0].setData(activityTypes, true);
      var chartData = activityTypesChart.series[0].data
      chartData.forEach(activity => {
        // console.log(activity)
        activity.update({
          color: getActivityColor[activity.name]
        }); // other get color
      })

    };

      
    function resetLayerQueryR(source=null) {
      //$('#keyword').val(''); //replace string in search box
      //console.log("resetting");
      regionSelectionList = []; //clear selected list 
      if (source != null){
        runLayerQuery(); // rerun the query with this list cleared, otherwise wait to trigger Layer Query
      }

       var selectedPoints = regionsChart.getSelectedPoints(); // find what currently selected in the chart 
       $.each(selectedPoints, function(i, p) {
//          console.log("selected point" + p.name);
          p.select(false); //Set the selection state of the unidentified points to "false"
       });

      // RESET COLORS 
      var series = regionsChart.series[0];
      for (var i=0; i < series.data.length; i++){
        var point = series.data[i];
          point.update({color: getRegionColor[point.name]});
      }
       regionsChart.redraw(); // redraw the chart now that is has no selection
    }; 



    function resetLayerQueryT() {
      //console.log("resetting");
      //$('#keyword').val(''); //replace string in search box
      slider.noUiSlider.set([1990, sliderMaxYear]); // reset the slider values
      calStartDate = 1990; // Changed from null to 1990 for the reset button --> check in for issues
      calEndDate = null;
      // runLayerQuery(); // run the layer query (no time involved)
    }; 

    function resetLayerQueryA(source=null) {
      //$('#keyword').val(''); //replace string in search box
      //console.log("resetting");
      typeSelectionList = []; //clear selected list 
      if (source != null){
        runLayerQuery(); // rerun the query with this list cleared, otherwise wait to trigger Layer Query
      }

      var selectedPoints = activityTypesChart.getSelectedPoints(); // find what currently selected in the chart 
      //console.log(selectedPoints)
       $.each(selectedPoints, function(i, p) {
         p.select(false); //Set the selection state of the unidentified points to "false"
       });

      //RESET COLORS
      var series = activityTypesChart.series[0];
      for (var i=0; i < series.data.length; i++){
        var point = series.data[i];
          point.update({color: getActivityColor[point.name]});
      }

      activityTypesChart.redraw();
    };


     function resetLayerQueryS() { // use the top reset button to reset everything
      //console.log("resetting");
      $('#keyword').val(''); //replace string in search box
      
      // reset everything else
      resetLayerQueryT();
      resetLayerQueryR();
      resetLayerQueryA();
      
      runLayerQuery(); // run the layer query ONCE
    }; 

    var popup = L.popup({closeButon: false});
    //open popup - note featureover is a carto.js function, not a leaflet function.
            
    
  //  function refreshNumberOfActivitiesWidget(numActivities) {
  //     //var widget = document.querySelector('#numActivityWidget');
  //     console.log("rfAct math.floor =", Math.floor(numActivities))
  //     console.log("refresh")
  //     $("#activity-count-result").text(Math.floor(numActivities));
  //   };

	var refreshMaxYearActivitiesWidget = function(maxActivities) {
	      //var widget = document.querySelector('#numActivityWidget');
	      var x = Math.floor(maxActivities);
	      console.log(x);
	    };

    function checkDate(fromDate, currentDate, toDate){
      fromDate = new Date(fromDate).getTime()
      toDate = new Date(toDate).getTime()
      currentDate = new Date(currentDate).getTime()
      // console.log("vars =", fromDate, '<=', currentDate, '<=', toDate)
      return (fromDate <= currentDate && currentDate <= toDate)
    }
    
  var baseLng = 10
  var baseLat = 10
  const shiftFactor = 0.3 // increase total lat shift value with each successive event in a city
  var shiftValue = 0.3 // latitude increase for each successive event in a city (.3, .6, .9, etc with a shiftFactor of .3)
  const baseShift = 0.3

function moveChips(jsonData){
	console.log('moveChips()')
	jsonData.sort((a, b) => {
		const cityA = a.properties.city.toLowerCase();
		const cityB = b.properties.city.toLowerCase();
    const dateA = new Date(a.properties.start_date); 
    const dateB = new Date(b.properties.end_date);
		// return cityA.localeCompare(cityB);
    if (cityA !== cityB) {
        return cityA.localeCompare(cityB);
    }
    return dateA - dateB;
	});

	for(value in jsonData){
		var activity = jsonData[value]
    // console.log(activity)
		currentLng = activity.geometry.coordinates[0]
		currentLat = activity.geometry.coordinates[1]
		if(currentLng != 0 && currentLat != 0){
			if((currentLng == baseLng) && (currentLat == baseLat)){
				// console.log('Matching lng and lat! shift here', activity.properties.city)
				activity.geometry.coordinates[1] = (currentLat + shiftValue)
				shiftValue += shiftFactor
			} else {
				// console.log('Change base lng/lat!', activity.properties.city)
				baseLng = currentLng
				baseLat = currentLat
				shiftValue = baseShift
			}
		}		
	}

  console.log('setting new source data',jsonData)
  // console.log(map.getFilter('nsrc-info'))
	// reset data layer to show shifted circles
	map.getSource('nsrcInfo').setData({type: 'FeatureCollection', features: jsonData})
  map.setLayoutProperty('nsrc-info', 'circle-sort-key', ['get', 'event_id'])
}

function filterData(data){
	let newData = data.features.filter(function (feature) {    
    var searchCondition = search ? (feature.properties.city.toLowerCase().includes(searchTerm) || feature.properties.country.toLowerCase().includes(searchTerm) || feature.properties.countrycode.toLowerCase().includes(searchTerm) || feature.properties.activity.toLowerCase().includes(searchTerm)) : true
    let typeFilterCondition = typeSelectionList.length > 0 ? typeSelectionList.includes(feature.properties.activity_group) : true
    let regionFilterCondition = regionSelectionList.length > 0 ? regionSelectionList.includes(feature.properties.region) : true

    var startDate = feature.properties.start_date
    var endDate = '2100-12-31'
    if(calEndDate != null){
        endDate = calEndDate + '-12-31'
    }

    return checkDate(calStartDate.toString(), startDate, endDate) && typeFilterCondition && regionFilterCondition && searchCondition

  });
  // console.log(newData)
  return newData
}

// function to update activity and region counts on runLayerQuery()
function updateEventCounts(data){
  console.log('updateEventCounts()', data)
  activityCountList = {
    "Workshop": 0,
    "Assist with infrastructure": 0,
    "Presentation or Tutorial": 0,
    "Technical conference": 0
  }
  regionCountList = {
		"Latin America/Caribbean islands": 0,
		"Africa": 0,
		"North America": 0,
		"Asia/Australia/Pacific": 0,
		"Europe": 0,
		"Middle East" : 0,
  }

  // sort through data and update countList arrays
  data.forEach(function(feature)  {
    // updateRegionCounts
    var region = feature.properties.region
    if (region) {
        if (regionCountList.hasOwnProperty(region)) {
            regionCountList[region]++;
        } 
    }

    // update activity counts
    var activity = feature.properties.activity_group
    if(activity){
      if(activityCountList.hasOwnProperty(activity)){
        activityCountList[activity]++
      }
    }

  });

  var sortedRegions = Object.entries(regionCountList).sort((a, b) => a[1] - b[1]);
  var sortedRegionObject = Object.fromEntries(sortedRegions);
  regionCountList = structuredClone(sortedRegionObject)

  var sortedActivities = Object.entries(activityCountList).sort((a, b) => a[1] - b[1]);
  var sortedActivitiesObject = Object.fromEntries(sortedActivities);
  activityCountList = structuredClone(sortedActivitiesObject)

}


var searchTerm=[]
  function runLayerQuery(search=null) {
    console.log('runLayerQuery()', search)
    $('#keyword').val('')
    // NOTE: concatenations below produce arrays that are structured something like this: 
    // activityFilter=[
    //   "all",
    //   ["in", 'activity_group'].concat(typeSelectionList),
    //   ["in", 'region'].concat(regionSelectionList),
    // ]
    // produces:
    // ["all",
    // ['in', 'activity_group', 'Workshop'],
    // ['in', 'region', 'Africa']
    // ]
 
    // BUILD MAPBOX FILTER //
    activityFilter=["all"]
    typeFilter = []
    regionFilter = []
    timeFilter=[]
    endFilter=[]
    textFilter=[]

    // add activity type to filter condition
    if (typeSelectionList.length > 0) {
      typeFilter = ["in", 'activity_group'].concat(typeSelectionList),
      activityFilter.push(typeFilter)
      // console.log(typeFilter)
    }
    // add activity region to filter condition
    if (regionSelectionList.length > 0) {
      regionFilter = ["in", 'region'].concat(regionSelectionList),
      activityFilter.push(regionFilter)
      // console.log(regionFilter)
    }
    // add activity start date to filter condition
    if (calStartDate != null){
      if(search){
        // console.log('SEARCHIN')
        timeFilter = [">",  ["get", "start_date"]].concat(calStartDate + "-01-01")
      } else {
        timeFilter = [">",  "start_date"].concat(calStartDate + "-01-01")
      }
      activityFilter.push(timeFilter)
    }
    // add activity end date to filter condition
    if (calEndDate != null){
      if(search){
        endFilter = ["<", ["get", "end_date"]].concat(calEndDate +"-12-31")
      } else{
        endFilter = ["<", "end_date"].concat(calEndDate +"-12-31")
      }
      // console.log(endFilter)
      activityFilter.push(endFilter)
    }

    // handler for text search
    // note: https://docs.mapbox.com/style-spec/reference/expressions/#string
    searchTerm.pop()

    if(search != null){
      console.log('search is found for map.setFilter')
      searchTerm.push(search.toString().toLowerCase())

      // will capture all activities in the substring of search
      // search: seattle -> pulls all seattle activities even though geoJSON city property is "Seattle, Washington" or "Seattle, WA"
      // search: us -> pulls all usa events, but also cities with us such as Austria -- Issue?
      textFilter =    
      ['any',
        ['in', search.toLowerCase(), ['downcase', ['get', 'city']]],
        ['in', search.toLowerCase(), ['downcase', ['get', 'country']]],
        ['in', search.toLowerCase(), ['downcase', ['get', 'countrycode']]],
        ['in', search.toLowerCase(), ['downcase', ['get', 'activity']]],
      ]
      // add activity end date to filter condition
      activityFilter.push(textFilter)
    }
    console.log(activityFilter, map.getSource('nsrcInfo'))
    map.setFilter('nsrc-info', activityFilter)

    let filteredFeatures = filterData(activityDataJSON)
    $("#activity-count-result").text(Math.floor(filteredFeatures.length));
    // only reselt total on 1st load
    if (document.getElementById("activity-count-total").innerHTML == 'xxx'){
      $("#activity-count-total").text(Math.floor(filteredFeatures.length));
    }

    // update event counts here
    updateEventCounts(filteredFeatures)

    // visualize the filtered chips on map
    let eventsCopy = structuredClone(filteredFeatures)
    moveChips(eventsCopy)

    // update region and activity counts here
    var regionArray = Object.entries(regionCountList).sort((a, b) => b[1] - a[1]);
    console.log(regionArray)
    refreshRegionsWidget(regionArray)

    var activityArray = Object.entries(activityCountList).sort((a, b) => b[1] - a[1]);
    console.log(activityArray)
    refreshActivityTypesWidget(activityArray)

  }; // END OF RunLayerQuery()

  // runLayerQuery after load, to stack chips
  setTimeout(() => {
    //console.log('sheesh')
    if (mapLoaded) runLayerQuery();
  }, 1500)

    
    // hard coded start date for checkDate function 
    var calStartDate = 1990;
    var calEndDate = null;

    // TIME handlers //
    function buildTimeQuery(){
        var sql="";
        if (calStartDate != null && calEndDate != null){
          var thisStartDate = "DATE'"+calStartDate+"-01-01'";
          var thisEndDate = "DATE'"+calEndDate+"-12-31'";
          var sql = " start_date >" + thisStartDate + "AND start_date < " + thisEndDate;
          activityDataset.setQuery(sqlActivities);
        } else if (calStartDate != null){
          var thisStartDate = "DATE'"+calStartDate+"-01-01'";
          var sql = " start_date >" + thisStartDate;
        } else if (calEndDate != null){
          var thisEndDate = "DATE'"+calEndDate+"-01-01'";
          var sql = " start_date <" + thisEndDate;
        }
        // run the query
        return sql;
    };

    var slider = document.getElementById('slider');
    today = new Date();
    sliderMaxYear = today.getYear()+1900 // get current year for slider max
    noUiSlider.create(slider, {
        start: [1990, sliderMaxYear],
        connect: true,
        tooltips: [true, true],
        range: {
            'min': 1990,
            'max': sliderMaxYear
        },
        format: { //integer values only
          from: function(value) {
            return parseInt(value);
        },
          to: function(value) {
            return parseInt(value);
        }
    }
    });

    //on the "end" of a slider move (mouseup), set the date values
    slider.noUiSlider.on('end', function(values, handle){ 
      calStartDate = values[0];
      calEndDate = values[1];
      runLayerQuery();
    });

    // End time handlers //
    
    // TEXT SEARCH HANDLER
    function setKeyword() {
      console.log('setKeyword()')
	    var keyword = $('#keyword').val().trim();
	    if ( keyword == "" ) {
	        return; // if clicked with no value, don't run anything
	    }

        //"maintain filters" not ckecked, reset the selection graphs
        if (! document.getElementById("resetWidgets").checked) {
          resetLayerQueryR();
          resetLayerQueryA();
          resetLayerQueryT();
        } 
        // run search
        runLayerQuery(keyword);
    };

        
    function showRegionsF() {
      if (document.getElementById('showRegions').checked == true){
        console.log("show regions")
        map.setLayoutProperty('Activity Map Regions', 'visibility', 'visible')
        map.getStyle().layers.forEach(function(layer) {
          if (layer.id.includes('Region Borders')) {
            map.setLayoutProperty(layer.id, 'visibility', 'visible');
          }
        });
      } else {
        console.log("hide regions")
        map.setLayoutProperty('Activity Map Regions', 'visibility', 'none')
        map.getStyle().layers.forEach(function(layer) {
          if (layer.id.includes('Region Borders')) {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
          }
        });
      }
    }

// text search box
    var input= document.getElementById("keyword");
         input.addEventListener("keyup", function(event){
          if (event.keyCode === 13){
            event.preventDefault();
            document.getElementById("searchButton").onclick();
          }
         });
      
    
      // From BOX(-179.5 -89.9,179.3 82.3) to bounds object
     function parseExtent (extent) {
        const floatRegex = /-?[0-9]\d*(\.\d+)?/g;
        const matches = extent.match(floatRegex);
        var w, s, e, n;
        w = (Number.parseFloat(matches[0]) > 140) ? 140 : Number.parseFloat(matches[0])
        w = (w < -140) ? -140 : w
        e = (Number.parseFloat(matches[2]) > 140) ? 140 : Number.parseFloat(matches[2])
        e = (e < -140) ? -140 : e
        s = (Number.parseFloat(matches[1]) > 60) ? 60 : Number.parseFloat(matches[1])
        s = (s < -60) ? -60 : s
        n = (Number.parseFloat(matches[3]) > 60) ? 60 : Number.parseFloat(matches[3])
        n = (n < -60) ? -60 : n
        

        // return {
        //   west: Number.parseFloat(matches[0]),
        //   south: Number.parseFloat(matches[1]),
        //   east: Number.parseFloat(matches[2]),
        //   north: Number.parseFloat(matches[3])
        // };

        return {
          west: w,
          south: s,
          east: e,
          north: n
        };
      }  

 
//     report zoom changes for debugging
//     map.on("zoomend", function(){
//        zoomLev = map.getZoom();
//        console.log(zoomLev);
//    });

      
