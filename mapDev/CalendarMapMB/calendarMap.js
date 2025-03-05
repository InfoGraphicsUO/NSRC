var takeScreenShot = function(fileType) {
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
		  
		  for (a in getLanguageColor) {
			if (languageSelectionList.includes(a) || languageSelectionList.length == 0) {
			  // L.innerHTML +=
			  //     '<i style="background-color:' + getActivityColor[a] + ';"></i> ' + a+'<br>';
			  // }
			  L.innerHTML +=
				'<i style="color:' + getLanguageColor[a] + ';" class="fas fa-circle fa-sm"></i> ' + a+'<br>';
			}
		  }
		  
	
		  // original html2canvas call
		  html2canvas(document.getElementById("map"), {
			useCORS: true,
			onrendered: function (canvas) { 
				var tempcanvas=document.createElement('canvas');
				var m = document.getElementById("map");
				tempcanvas.width=m.clientWidth;
				tempcanvas.height=m.clientHeight;
				var context=tempcanvas.getContext('2d');

				context.fillStyle = "white";
				context.fillRect(0, 0, tempcanvas.width, tempcanvas.height); // give the canvas a background	

				context.drawImage(map.getCanvas(),0,0) // draw the mapbox map's canvas
				context.drawImage(canvas, 0,0); // draw the parent divs to the canvas
				var link = $('#download').get(0);
				link.href=tempcanvas.toDataURL('image/png');   //function blocks CORS

				// link.href=map.getCanvas().toDataURL()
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
					pdf.addImage(link.href, 'PNG',12,8);
					pdf.save("NSRCmap.pdf");
				}
			}
		});
		  
	   	// reset legend etc
		document.getElementById("map").classList.remove("mapScreenshot"); // make the map div transparent 
		L = document.getElementById("screenshotLegend")
		L.innerHTML='';
	
}


$(function() {
	if ($(window).width() <= 769) {
		$('.toggle-side').show();
		$('#sidebar').hide();
	}
	$('.toggle-side').on('click', function() {
		$('#sidebar').show();
		$('.toggle-side').hide();
	})
	$('.close-side').on('click', function() {
		$('#sidebar').hide();
		$('.toggle-side').show();
	})
})
$(window).on('resize', function() {
	var win = $(this); //this = window
	if (win.width() >= 769) {
		$('.toggle-side').hide();
		$('#sidebar').show();
	}
	if (win.width() <= 768) {
		$('.toggle-side').show();
		$('#sidebar').hide();
	}
});
// activity colors lookup function used for the popups
const getLanguageColor = {
	"English": '#3A9F1D', //green
	"Spanish": 'orange', // orange
	"French": '#7F1919', // maroon
	"Chinese (Traditional)": '#194B91' //blue
};
//activity colors array. used by both the chart and the map.
// var languageColors = [getLanguageColor["French"], getLanguageColor["Chinese (Traditional)"],getLanguageColor["English"],getLanguageColor["Spanish"], '#000000'];

const getRegionColorDark = {
	"Africa": '#a38095', // purple. darker: a38095
	"Asia/Australia/Pacific": '#9d9865', //sage. darker: #9d9865
	"Europe": '#f4a260', // light orange. darker: f4a260
	"Latin America/Caribbean islands": '#e5ba4f', // mustard. darker: e5ba4f
	"Latin America/Caribbean Islands": '#e5ba4f', // mustard. darker: e5ba4f
	"North America": '#56b1a5', // teal. darker: 56b1a5
	"Middle East": '#e97a5d', // salmon. darker: e97a5d
	"Global": 'transparent', // grey. darker: 616161
	"":'transparent'
};

// variables for circles
const fewToMostCircles = ['l1', 'l2', 'l3', 'l4', 'l5']
var circValues = []


//region colors used for map labels (darker shades) 
var regionLabelColors = [
	getRegionColorDark["Africa"],
	getRegionColorDark["Asia/Australia/Pacific"], 
	getRegionColorDark["Europe"],
	getRegionColorDark["Global"],  
	getRegionColorDark["Latin America/Caribbean Islands"], 
	getRegionColorDark["Middle East"],
	getRegionColorDark["North America"], 
	getRegionColorDark[""],
	getRegionColorDark[""]];

const getRegionColor = {
	"Africa": '#C3ACBA',
	"Asia/Australia/Pacific": '#bbb794',
	"Europe": '#F9CCA8',
	"Latin America/Caribbean islands": '#EFD492',
	"North America": '#8AC9C1',
	"Middle East": '#f2b1a0',
	"Global": '#888',
	"": '#bbb'
};
// Regions colors for HighChart  (follows order of counts of events in chart, may need to be swapped if order of events by region changes)
var regionsColors = [getRegionColor["Asia/Australia/Pacific"], getRegionColor["Europe"], getRegionColor["Africa"], getRegionColor["Global"], getRegionColor["North America"],getRegionColor["Latin America/Caribbean islands"], getRegionColor["Middle East"]]
console.log(regionsColors)
// Highcharts code
var languageSelectionList = []; // empty list, so all events (no clause) by default
var regionSelectionList = []; // empty list, so all events (no clause) by default
var calStartDate, calEndDate = null; // empty dates by default
var eventType = "all"; // all events (no clause) by default
var sqlActivities1 = $('#sql_template1').html();
var sqlActivities2 = $('#sql_template2').html();
var sqlActivities = sqlActivities1 + sqlActivities2;
//** BOUNDS **// 
// bounds example: https://bl.ocks.org/ivanmalagon/4c6607df493cca652624e094568593ec  from https://gis.stackexchange.com/questions/274352/fitting-bounds-with-carto-js
var apiKey = '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9'// MASTER //'qRRh6WDQk5Rz6gFvHNuckA'; // key for layers "nsrc_activities_calendar_events_1" and "workshops1600"
var apiKey2 = '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9';// MASTER //'Uz1nqPBWCQVSAD_NrX23Lw'; // key for layers NSRC Activities (base layers)
var username = 'infographics';
var previousPoint = null;
var currentHoverFeature = ""

// home extent  
var lat = 0;
var lng = 0; // -40 for activity map
var zoom = 2;
if (L.Browser.mobile) {
	var lng = 0;
	zoom = 0;
}

const mapNumRange = (num, inMin, inMax, outMin, outMax) =>
((num - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;


var regionsChart = Highcharts.chart('regionsChart', {
	chart: {
		reflow: false,
		renderTo: 'regionsChart',
		type: 'bar',
		height: 170,
        width: 325,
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
		}
      },
	yAxis: {
		min: 0,
		title: {
			text: 'Number of Events'
		}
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
						console.log('click on regionsChart')
						$('#keyword').val(''); //replace string in search box
						if (e.shiftKey || e.ctrlKey) { //Shift-Click       
							// check if it was already selected.
							var index = regionSelectionList.indexOf(this.name);
							if (index !== -1) {
								// if it was already selected, remove it from the selection
								regionSelectionList.splice(index, 1);
							} else { // otherwise add to list
								regionSelectionList.push(this.name);
							}
						} else { //  regular click
							//check if any are already selected
							if (regionSelectionList.length > 1) {
								//if more than one, high charts treats this as a clear/reset
								regionSelectionList = [];
								//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
								//                if(navigator.userAgent.indexOf("Firefox") == -1 ) {
								var series = this.series;
								for (var i = 0; i < series.data.length; i++) {
									var point = series.data[i];
									point.update({
										color: getRegionColor[point.name]
									}); // other get color
								}
								//              }
							} else {
								// one or none are selected
								var index = regionSelectionList.indexOf(this.name);
								if (index !== -1) {
									// if it was already selected, remove it from the selection
									regionSelectionList.splice(index, 1);
									//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
									//                  if(navigator.userAgent.indexOf("Firefox") == -1 ) {
									var series = this.series;
									for (var i = 0; i < series.data.length; i++) {
										var point = series.data[i];
										point.update({
											color: getRegionColor[point.name]
										}); // other get color
									}
									//                }
								} else {
									// if it wasn't, it is the new selection
									regionSelectionList = [this.name];
								}
							}
						}
						//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
						//        if(navigator.userAgent.indexOf("Firefox") == -1 ) {
						// FOR GREYING OUT NON SELECTED BARs
						if (regionSelectionList.length > 0) {
							console.log('HERE')
							var series = this.series;
							console.log(series.data)
							for (var i = 0; i < series.data.length; i++) {
								var point = series.data[i];
								if (!regionSelectionList.includes(point.name)) { // if not selected
									// console.log('Going grey on', point.name)
									point.update({
										color: '#CCCCCC'
									}); // make grey
								} else {
									// console.log('Color time on', point.name, point, getRegionColor[point.name])
									point.update({
										color: getRegionColor[point.name]
									}); // other get color
								}
							}
						}
						//        }
						//console.log(languageSelectionList);
						if(agType == "city" ){
							runLayerQuery(); // run the activity layer query 
						} else if(agType == "country" ){
							console.log('at regions chart')
							runCountryQuery(); // run the country query
						} else if(agType == "region"){
							runRegionQuery() // run the region query
						}
					}
				}
			},
			dataLabels: {
				enabled: true,
				color: '#666666'
			}
		}
	},
	tooltip: {
		enabled: false,
		valueSuffix: ' millions'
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

// Initiating Map
// mapboxgl.accessToken = 'pk.eyJ1IjoiZGxlZ2c0OCIsImEiOiJjbHBpcjhucDkwMXp5MmxvdXZ4OTA3ajIzIn0.VrClHW1R9SYZLfcmTzvrLA';
// const styleLink = 'mapbox://styles/dlegg48/clpirxpev007601q1crlyb3xj'

mapboxgl.accessToken = "pk.eyJ1IjoiaW5mb2dyYXBoaWNzIiwiYSI6ImNqaTR0eHhnODBjeTUzdmx0N3U2dWU5NW8ifQ.fVbTCmIrqILIzv5QGtVJ2Q"
var styleLink = 'mapbox://styles/infographics/cm7maxf67007j01sm2sqi13nw'

var map = new mapboxgl.Map({
    container: 'map', // container ID
    style: styleLink,
    // projection: "naturalEarth",
	attributionControl: false,
    zoom: 1, // starting zoom
	preserveDrawingBuffer: true
});
map.setMinZoom(1);
map.getCanvas().style.cursor = 'default'
map.dragRotate.disable();

var dataLink = 'https://pages.uoregon.edu/infographics/dev/NSRC/CalendarMapMB/data/workshops.geojson'
// initilizer for JSON data
var eventDataJSON;
// // list of OTHER languages (not part of main 4)
var otherLanguages = []
// array of country codes and count of events
var countryCountList
// var for array of region count, built up as {'North America':15, 'Africa': 23, etc}
var regionCountList

$.getJSON(dataLink, function(data){
	eventDataJSON = data
})

// map initialization, set limits if NOT on mobile
if (!L.Browser.mobile) {
	map.setMaxBounds([
		[-225, -90],
		[225, 75]
	]);
	map.setMinZoom(0);
	map.setMaxZoom(8);
}

map.on('load', () => {
	map.setFilter('Region Labels', ['!=', ['get', 'name'], 'Global']);


    map.addControl(new mapboxgl.AttributionControl({
        customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '            
    }));
	map.addControl(new mapboxgl.NavigationControl({
		showCompass: false
	}), 'top-right')
	var attribution = document.querySelector('.mapboxgl-ctrl-attrib')
	attribution.id = 'tesatgsd'
	attribution.classList.add('legend')
	
	// add geojson data for events
	map.addSource('nsrcInfo', {
		type: 'geojson',
		data: dataLink
	})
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
			'circle-color': [
				'match',
				['get', 'language1'],
				"English", '#3A9F1D', // green
				"Spanish", 'orange', // orange
				"French", '#7F1919', // maroon
				"Chinese (Traditional)", '#194B91', //blue
				'#000000'
			]
		}
	})

	
	// set the intial date on load to todayf
	start_timepicker.setDate(moment().toDate())

	var streamingData = []
	var virtualData = []

	// load region data onto highcharts
	$.getJSON(dataLink, function(data){
		console.log(data)
		// storing data in this global variable
		// eventDataJSON = data

		// counters for region graph
		var africaCount = 0, asiaCount = 0, naCount = 0, latinCount = 0, europeCount = 0, mideastCount = 0, globalCount = 0;


		// loop for counters and other languages list
		for(var eventData in data.features){

			var regionValue = data.features[eventData].properties.region
			var lang1 = data.features[eventData].properties.language1
			// counters for region graph
			if(regionValue === "Africa"){
				africaCount+=1
			} else if(regionValue === "Asia/Australia/Pacific"){
				asiaCount+=1
			} else if(regionValue === "North America"){
				naCount+=1
			} else if(regionValue === "Latin America/Caribbean islands"){
				latinCount+=1
			} else if(regionValue === "Europe"){
				europeCount+=1
			} else if(regionValue === "Middle East"){
				mideastCount+=1
			} else if(regionValue === "Global"){
				globalCount += 1
			}

			// if language1 is an 'Other', add to otherLanguages list 
			if(lang1 != "English" && lang1 != "Spanish" && lang1 != "French" && lang1 != "Chinese (Traditional)"){
				if( !(otherLanguages.includes(lang1)) ){
					// console.log("concating", lang1)
					otherLanguages.push(lang1)
				}
			}
		} // end for loop

		// Create regions array and data for regions graph
		// regionArray = [["Africa", africaCount], ["Asia/Australia/Pacific", asiaCount], ["North America", naCount], ["Latin America/Caribbean islands", latinCount], ["Europe", europeCount], ["Middle East", mideastCount], ["Global", globalCount]]
		// regionArray.sort(function(a, b) {
		//   return b[1] - a[1]
		// })
		// refreshRegionsWidget(regionArray)

		// load number of events (upcoming on load)
		// $("#activity-count-result").text(Math.floor(eventDataJSON.features.length)); // set count of data loaded in
	}) // End getJSON function


	// trials of country filter cholorapleth
	map.addSource('countries', {
		type: 'vector',
		url: 'mapbox://mapbox.country-boundaries-v1'
	})

	const WORLDVIEW = 'US'
	const worldview_filter = [ "all", [ "==", ["get", "disputed"], "false" ], [ "any", [ "==", "all", ["get", "worldview"] ], [ "in", WORLDVIEW, ["get", "worldview"] ] ] ];

	map.addLayer(
		{
		'id': 'countries-join',
		'type': 'fill',
		'source': 'countries',
		'source-layer': 'country_boundaries',
		'layout': {
			'visibility': 'none'
		},
		'filter': worldview_filter
		},
		'admin-1-boundary-bg'
	);

	map.addLayer(
		{
		'id': 'countries-borders',
		'type': 'line',
		'source': 'countries',
		'source-layer': 'country_boundaries',
		// 'layout': {
		// 	'visibility': 'none'
		// },
		'paint': {
            'line-color': 'rgba(0,0,0,0)', 
			// 'line-color': 'orchid', 

            'line-width': 4
        },
		'filter': worldview_filter
		},
		'countries-join'
	);

	// global regions text
	// map.addLayer({
	// 	'id': 'globalText',
	// 	'type': 'symbol',
	// 	'source': {
	// 		'type': 'geojson',
	// 		'data': {
	// 			'type': 'FeatureCollection',
	// 			'features': [{
	// 				'type': 'Feature',
	// 				'geometry': {
	// 					'type': 'Point',
	// 					'coordinates': [-19.069, -21.369]
	// 				},
	// 				'properties': {
	// 					'text': 'Global'
	// 				}
	// 			}]
	// 		}
	// 	},
	// 	'layout': {
	// 		'text-field': ['get', 'text'],
	// 		'text-size': 18,
	// 		'visibility': 'none',
	// 		'text-halo-width': .5,
	// 		'text-halo-color': 'white'
	// 	}
	// }, 'Region Labels')

})  // End map.on load


function setCircleLegend(){
	circValues=[]
	// console.log('countryCountList at setCircleLegend()', countryCountList)
	try{
		// seting for country filter
		if(agType == 'region'){
			console.log('REGION TIME')
			minVal = Math.min(...Object.values(regionCountList));
			maxVal = Math.max(...Object.values(regionCountList));
		} else {
			console.log('COUNTRY TIME', countryCountList)
			minVal = Math.min(...Object.values(countryCountList));
			maxVal = Math.max(...Object.values(countryCountList));

		}

	} catch (error){
		console.log('error in setCircleLegend()')
		maxVal = 0
	}
	// console.log('maxVal at setCircleLegend()', maxVal)
	quarterVal = Math.round(maxVal*.25)
	halfVal = Math.round(maxVal*.50)
	threeQuarterVal = Math.round(maxVal*.75)
	// circValues is an empty list of integers, initialized on a scale using active json data and rgb.
	circValues.push(mapNumRange(minVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(quarterVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(halfVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(threeQuarterVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(maxVal, 0, maxVal, 0, 255))
	console.log('circValues after pushing', circValues)
	for(var circleID in fewToMostCircles){
		circle = document.getElementById(`${fewToMostCircles[circleID]}`)
		// circColor = circValues[circleID]
		// scaledCount = mapNumRange(circValues[circleID], 0, maxVal, 0, 255)
		scaledCount = circValues[circleID]
		// console.log(scaledCount)
		const thisRed = (scaledCount/1.5) 
		const thisGreen = (scaledCount) + 50
		const thisBlue = (scaledCount/1.25 ) + 10
		// console.log(`rgb(${thisRed}, ${thisGreen},${thisBlue})`)
		circle.style.color  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
	}
} // end setCircleLegend

function hideCircles(){
	map.setPaintProperty('nsrc-info', 'circle-stroke-width', 0)
	map.setPaintProperty('nsrc-info', 'circle-opacity', 0)
}

function showCircles(){
	map.setPaintProperty('nsrc-info', 'circle-stroke-width', .5)
	map.setPaintProperty('nsrc-info', 'circle-opacity', 1)
}

//change the details in the panel
function activityDetails(featureEvent) {
	document.getElementById("eventPane").style.display="block";
	document.getElementById("hoverInstruction").style.display="none";
	
	var data = featureEvent.properties
	//popup.setLatLng(featureEvent.latLng);
	//console.log(featureEvent.data)
	var eventFlag = "https://nsrc.org/nsrc_images/flags/" + data.country.toUpperCase() + ".gif"
	$("#eventFlag").attr('src', eventFlag);
	$("#eventTitle").text(data.title);
	//$("#eventLang").attr('color', getLanguageColor[featureEvent.data.language1]);	
    $("#eventLocationLabel").text(data.location_label)
	$("#eventComment").text(data.comment)
	var contactInfo = ''
	// if(data.contact_name){
	// 	contactInfo = data.contact_name
	// 	if(data.contact_email)  contactInfo += ", " + "<a href='mailto:"+data.contact_email+"'>"+data.contact_email+"</a>"  
			
	// } 
	$("#eventContact").text(data.contact_name)
	$("#eventEmail").attr('href','mailto:'+data.contact_email)
	
	$("#eventCountry").text(data.country.toUpperCase())
	// $("#eventLink").text(data.url)
	$("#eventLink").attr('href',data.url)

	if (data.region_secondary == "") {
			$("#eventRegion").text(data.region);
	} else {
		$("#eventRegion").text(data.region + ",  " + data.region_secondary);
	}

	if (data.language2 == "") {
			$("#eventLang").text(data.language1);
	} else if(data.language3=="") {
		$("#eventLang").text(data.language1 + ",  " + data.language2);
	} else {
		$("#eventLang").text(data.language1 + ",  " + data.language2+ ",  " + data.language3);
	} 
	if (data.other_language != ""){
		var langText = $("#eventLang").text()
		$("#eventLang").text(langText + ",  " + other_language); 	
	}
	// if (data.date_begin == data.date_end) {
	// 		$("#eventDates").text(data.date_begin.toString())
	// } else {
		$("#eventDates").text(data.date_label)
			//data.month.toString()+ " " .toString() + " to " + data.date_end.toString());
		//popup.openOn(map);
	// }
}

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

function refreshRegionsWidget(regionsVar) {
	// console.log(regionsChart)
	regionsChart.series[0].setData(regionsVar, true);
	// console.log("here 3");
	console.log(regionsChart.series[0])
	var chartData = regionsChart.series[0].data
	chartData.forEach(region => {
		// console.log(region)
		region.update({
			color: getRegionColor[region.name]
		}); // other get color
	})
};

// setTimeout(() => {
// 	const regionArray = Object.entries(regionCountList).sort((a, b) => b[1] - a[1]);	
// 	refreshRegionsWidget(regionArray);

// }, 1000)

function resetLayerQueryR() {
	$('#keyword').val(''); //replace string in search box
	//console.log("resetting");
	regionSelectionList = []; //clear selected list 

	if(agType == "city" ){
		runLayerQuery(); // run the activity layer query 
	} else if(agType == "country" ){
		runCountryQuery(); // run the country query
	} else if(agType == "region"){
		runRegionQuery() // run the region query
	}

	var selectedPoints = regionsChart.getSelectedPoints(); // find what currently selected in the chart 
	$.each(selectedPoints, function(i, p) {
		//          console.log("selected point" + p.name);
		p.select(false); //Set the selection state of the unidentified points to "false"
	});
	// RESET COLORS 
	var series = regionsChart.series[0];
	for (var i = 0; i < series.data.length; i++) {
		var point = series.data[i];
		point.update({
			color: getRegionColor[point.name]
		});
	}
	regionsChart.redraw(); // redraw the chart now that is has no selection
};

function resetLayerQueryT() {
	// console.log("resetting T"); // debugging
	//$('#keyword').val(''); //replace string in search box
	//calStartDate = null;
	//calEndDate = null;
	document.getElementById("allTime").checked=true;
	document.getElementById("past").checked=false;
	document.getElementById("future").checked=false;
	document.getElementById("specified").checked=false;
	updateDateFilter();
	//runLayerQuery(); // run the layer query (no time involved)
};

function resetLayerQueryL(){
	console.log('reset langs list')
	languageSelectionList = []; //clear selected list 
	document.getElementById("English").checked = true;
	document.getElementById("Spanish").checked = true;
	document.getElementById("French").checked = true;
	document.getElementById("Chinese").checked = true;
	document.getElementById("Other").checked = true;
}

function resetLayerQueryType(){
	eventType = "all"
	document.getElementById("allCB").checked=true;
	document.getElementById("streamingCB").checked=false;

}

// reset ALL
function resetLayerQueryA() {
	$('#keyword').val(''); //replace string in search box
	//console.log("resetting");
	resetLayerQueryL(); // reset language
	resetLayerQueryType();// reset event type
	resetLayerQueryT(); // reset time (to all0

	runLayerQuery(); // rerun the query with this list cleared
	var selectedPoints = activityTypesChart.getSelectedPoints(); // find what currently selected in the chart 
	//console.log(selectedPoints)
	$.each(selectedPoints, function(i, p) {
		p.select(false); //Set the selection state of the unidentified points to "false"
	});
	//RESET COLORS
	var series = activityTypesChart.series[0];
	for (var i = 0; i < series.data.length; i++) {
		var point = series.data[i];
		point.update({
			color: getLanguageColor[point.name]
		});
	}
	activityTypesChart.redraw();
};

function resetLayerQueryS() { // use the top reset button to reset everything
	console.log("resetting S"); // debugging
	//$('#keyword').val(''); //replace string in search box
	// reset everything else
	
	resetLayerQueryR(); // reset regions
	resetLayerQueryL(); // reset language
	resetLayerQueryType();// reset event type
	resetLayerQueryT(); // reset time
	//resetLayerQueryA();
	runLayerQuery(); // run the layer query
};

$('#showRegions').change(function(){
	showRegionsF();
});

function showRegionsF() {
	if (document.getElementById('showRegions').checked == true) 
	{
	  console.log("show regions")
	  map.setLayoutProperty('Calendar Map Regions', 'visibility', 'visible')
	} 
	else {
	  console.log("hide")
	  map.setLayoutProperty('Calendar Map Regions', 'visibility', 'none')
	}
}

// function showCountry() {
// 	if (document.getElementById('showCountryCB').checked == true) {
// 		$('#showRegions').prop("checked",false).trigger("change");
// 		activityLayer.hide();
// 		countryFillLayer.show();
// 		regionFillLayer.hide();
// 	} else if (document.getElementById('showRegionCB').checked == true) {
// 		$('#showRegions').prop("checked",false).trigger("change");
// 		activityLayer.hide();
// 		countryFillLayer.hide();
// 		regionFillLayer.show();
// 	} else {
// 		$('#showRegions').prop("checked",true).trigger("change");
// 		activityLayer.show();
// 		countryFillLayer.hide();
// 		regionFillLayer.hide();
// 	}
// }

var popup = L.popup({
	closeButon: false
});

// Widget functions   
var refreshNumberOfActivitiesWidget = function(numActivities) {
	//var widget = document.querySelector('#numActivityWidget');
	$("#activity-count-result").text(Math.floor(numActivities));
	//console.log("Number = " + numActivities);
};

// // function clears the countryCountList and regionCountList array, repopulates it with info based on filters
function updateEventCounts(data) {
	console.log('updateEventCounts()')
	var countryTester = {}
	regionCountList = {
		"Latin America/Caribbean islands": 0,
		"Africa": 0,
		"North America": 0,
		"Asia/Australia/Pacific": 0,
		"Europe": 0,
		"Middle East" : 0,
		"Global": 0
	}

    // Calculate counts for each country
    data.forEach(function(feature) {

		// update Country counts
		var countryCodeTest = feature.properties.country.toUpperCase()
		if(countryTester.hasOwnProperty(countryCodeTest)){
			countryTester[countryCodeTest]++
		} else {
			countryTester[countryCodeTest] = 1
		}
		
		// Update region count
        let regionCode = feature.properties.region;
        if (regionCode) {
            if (regionCountList.hasOwnProperty(regionCode)) {
                regionCountList[regionCode]++;
            } 
        }
	});

	sortedCountries = Object.fromEntries(
		Object.entries(countryTester).sort((a, b) => a[1] - b[1])
	);
	countryCountList = structuredClone(sortedCountries);
	


	var sortedRegions = Object.entries(regionCountList).sort((a, b) => a[1] - b[1]);
	var sortedRegionObject = Object.fromEntries(sortedRegions);
	regionCountList=structuredClone(sortedRegionObject)

	console.log('regionCountList after update', regionCountList)
	console.log('countryCountList after update', countryCountList)
}

function clearRegionLabels(){
	// console.log('clearRegionLabels()')
	map.setLayoutProperty('Region Labels', 'text-field', [
        'format',
        ['get', 'name'], // Keep the original text
  
    ]);
}

// function will place text labels on the map with region counts when the region button is selected
function showRegionLabels(){
	console.log('showRegionLabels()')
	map.setLayoutProperty('Region Labels', 'text-field', [
		'format',
		['get', 'name'], // Keep the original text
		{ 'text-color': "black" },
		'\n',
		{},
		[
			'to-string',
			['match',
				['get', 'name'],
				'Latin America/Caribbean Islands', regionCountList['Latin America/Caribbean islands'],
				'Africa', regionCountList['Africa'],
				'North America', regionCountList['North America'],
				'Asia/Australia/Pacific', regionCountList['Asia/Australia/Pacific'],
				'Europe', regionCountList['Europe'],
				'Middle East', regionCountList['Middle East'],
				'Global', regionCountList['Global'],
				0 // default value if no match
			],
		],
		{'text-color': "black"}
	]);

	map.setFilter('Region Labels', null);


	// map.setLayoutProperty('Region Labels', 'visibility', [
	// 	'case',
	// 	['==', ['get', 'textId'], 'id_of_text_to_hide'], 
	// 	'none', 
	// 	'visible'
	// ]);

	// map.setLayoutProperty('globalText', 'text-field', [
	// 	'format',
	// 	['get', 'text'], // Keep the original text
	// 	{			
	// 		'text-halo-width': .5,
	// 		'text-halo-color': 'white'
	// 	},
	// 	'\n',
	// 	[
	// 		'to-string',
	// 		regionCountList['Global'],
	// 	],
	// 	{
	// 		'text-halo-width': .5,
	// 		'text-halo-color': 'white'
	// 	}
	// ]);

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
		return cityA.localeCompare(cityB);
	});

	for(value in jsonData){
		var activity = jsonData[value]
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
	map.getSource('nsrcInfo').setData({type: 'FeatureCollection', features: jsonData})
}

function filterData(data){
	console.log("filterData()")
	let newData = data.features.filter(function (feature) {
		var eventStartDate = feature.properties.date_begin
		var remoteProperty = feature.properties.remote
		var streamingProperty = feature.properties.streaming
		var longitude = feature.geometry.coordinates[0]
		var searchCondition = search ? (feature.properties.city.toLowerCase().includes(searchTerm) || feature.properties.country.toLowerCase().includes(searchTerm) || feature.properties.location_label.toLowerCase().includes(searchTerm) || feature.properties.title.toLowerCase().includes(searchTerm)) : true
		let regionCondition = regionSelectionList.length > 0 ? regionSelectionList.includes(feature.properties.region) : true;
		let languageCondition = languageSelectionList.length > 0 ? languageSelectionList.includes(feature.properties.language1) : true;
		let virtualCondition = virtualButton.checked == true ? remoteProperty=='1' : true
		let streamingCondition = streamingBox.checked==true ? streamingProperty =='1' : true

		var endDate = '2100-12-31'
		if(calEndDate != null){
			endDate = calEndDate
		}
		if(englishBox.checked == false && spanishBox.checked == false && frenchBox.checked == false && chineseBox.checked == false && otherBox.checked == false){
			return 0
		}
		return checkDate(calStartDate, eventStartDate, endDate) && longitude!=0 && searchCondition && regionCondition && languageCondition && virtualCondition && streamingCondition 
	});
	console.log('returning filtered newData', newData)
	return newData
}
var searchTerm=[]
function runLayerQuery(search = null) {
	console.log("runLayerQuery()", search)
	if(cityButton.checked && document.getElementById('showCountryCB').checked == false && document.getElementById('showRegionCB').checked == false){
		console.log('at RLQ event hover')
		enableEventHover()
	} else{
		console.log('at RLW disable hover')
		disableEventHover()
	}
	
	if(streamingBox.checked == true){
		disableEventTypes()
	} else if (streamingBox.checked == false){
		enableEventTypes()
	}

	$('#keyword').val(''); //replace string in search box
	searchTerm.pop()

	document.getElementById("eventPane").style.display="none";//get rid of last hover
	document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	
	// Building Mapbox Filter
	activityFilter=["all"] // entire filter constructor
	regionFilter=[]
	startDateFilter=[]
	endDateFilter=[]
	languageFilter=[]
	virtualFilter = []
	inPersonFilter =[]
	streamingFilter = []
	textFilter = []

	// Add activity region to filter condition
	if (regionSelectionList.length > 0){
		regionFilter = ["in", 'region'].concat(regionSelectionList)
		activityFilter.push(regionFilter)
	}
	// add language to filter cond
	if(languageSelectionList.length > 0){
		// if Other box is checked, include those languages in filter
		if(otherBox.checked && languageSelectionList.length < 10){
			languageSelectionList = languageSelectionList.concat(otherLanguages)
		}
		languageFilter = ['in', 'language1'].concat(languageSelectionList)
		activityFilter.push(languageFilter)
	}
	// adding From start date to filter
	if(calStartDate != null){
		if(search){
			startDateFilter = [">=", ["get","date_begin"]].concat(calStartDate)
		} else{
			startDateFilter = [">=", "date_begin"].concat(calStartDate)
		}
		activityFilter.push(startDateFilter)  
	}
	// adding To end date to filter
	if(calEndDate != null){
		if(search){
			endDateFilter = ["<=", ["get","date_end"]].concat(calEndDate)
		} else {
			endDateFilter = ["<=", "date_end"].concat(calEndDate)
		}
		activityFilter.push(endDateFilter)
	}
	// handler for virtual event type
	if (virtualButton.checked == true){
		// console.log('virtal events')
		virtualFilter = ["==", 'remote', '1']

		activityFilter.push(virtualFilter)
	}
	// handler for In person event type
	if(inPersonButton.checked == true){
		inPersonFilter = ["!=", 'remote', '1']
		activityFilter.push(inPersonFilter)
	}
	// handler for streaming checkbox
	if(streamingBox.checked == true){
		streamingFilter = ['==', 'streaming', '1']
		activityFilter.push(streamingFilter)
	}
	// handler for location search
	if(search != null){		
		searchTerm.push(search.toString().toLowerCase())  
		// properties to check for (ex with an event in Catania, Italy):
		// city: Catania
		// country: it
		// location_label: Catania, IT
		// title: TERENA Networking Conference 2006 (bold text under event count)

		// captures events with exact search to json property matching
		// search: seattle, washington -> seattle events but not those with "seattle, wa" name -- Issue!
		// search: us -> captures only usa activities
		// textFilter =    
		// ['any',
		//   ['==', ['downcase', ['get', 'city']], search.toLowerCase()],
		//   ['==', ['downcase', ['get', 'country']], search.toLowerCase()],
		//   ['==', ['downcase', ['get', 'location_label']], search.toLowerCase()],
		//   ['in', search.toLowerCase(), ['downcase', ['get', 'title']]]
		// ]

		// will capture allactivities in the substring of search
		// search: seattle - > pulls all seattle activities even though geoJSON city property is "Seattle, Washington"
		// search: us -> pulls all usa events, but also cities with us such as Austria -- Issue!
		  textFilter =    
		  ['any',
		    ['in', search.toLowerCase(), ['downcase', ['get', 'city']]],
		    ['in', search.toLowerCase(), ['downcase', ['get', 'country']]],
		    ['in', search.toLowerCase(), ['downcase', ['get', 'location_label']]],
			['in', search.toLowerCase(), ['downcase', ['get', 'title']]]
		  ]

		// add activity end date to filter condition
		activityFilter.push(textFilter)
	}

	console.log('applying filter', activityFilter, map.getSource('nsrcInfo'))
    map.setFilter('nsrc-info', activityFilter)

	let filteredFeatures = filterData(eventDataJSON)
	$("#activity-count-result").text(Math.floor(filteredFeatures.length));
	updateEventCounts(filteredFeatures)
	let eventsCopy = structuredClone(filteredFeatures)
	moveChips(eventsCopy)
	
	var regionArray = Object.entries(regionCountList).sort((a, b) => b[1] - a[1]);	
	refreshRegionsWidget(regionArray);
};

function runCountryQuery(search = null) {
	console.log('runCountryQuery()')
	runLayerQuery(search)

	setTimeout(() => {
		setCircleLegend()
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
		
		const matchExpression = ['match', ['get', 'iso_3166_1']];
		var maxVal = Math.max(...Object.values(countryCountList));

		for (var country in countryCountList){
			// console.log(countryCountList[country])
			var countryCount = countryCountList[country]
			scaledCount = mapNumRange(countryCount, 0, maxVal, 0, 255)
			const thisRed = (scaledCount/1.5) 
			const thisGreen = (scaledCount) + 50
			const thisBlue = (scaledCount/1.25 ) + 10
			const rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
			matchExpression.push(country, rgbColor)
		}
		matchExpression.push('rgb(200, 200, 200)')
		map.setPaintProperty('countries-join', 'fill-color', matchExpression)

		if(document.getElementById('showCountryCB').checked == true){
			map.on('mousemove', 'countries-join', (data) => {
				countryISO = data.features[0].properties.iso_3166_1
				countryName = data.features[0].properties.name_en
				// block antarctica from searches
				if(countryISO != "AQ"){
					var eventCount = countryCountList[countryISO]
					if(eventCount == null){
						eventCount=0
					}
					
					content2 = "<h4><img width='30' src='https://nsrc.org/nsrc_images/flags/" + countryISO.toUpperCase() 
					+ ".gif' onerror='this.onerror=null;'> "
					+ countryName + "</h4><h5>"
					+ eventCount + " events in "+ countryName +" matching current filter<br>"
	
					document.getElementById("country_regionPane").innerHTML=content2;
				}

				// highlighting country on hover

				// country boundaries (on land)
				map.setPaintProperty('admin-0-boundary', 'line-color', [
					'case',
					['!=', ['index-of', countryISO, ['get', 'iso_3166_1']], -1],
					'hsl(5, 37%, 50%)',
					'white'
				]);
				map.setPaintProperty('admin-0-boundary', 'line-width', [
					'case',
					['!=', ['index-of', countryISO, ['get', 'iso_3166_1']], -1],
					2,
					1
				]);

				// disputed boundaries
				map.setPaintProperty('admin-0-boundary-disputed', 'line-color', [
					'case',
					['!=', ['index-of', countryISO, ['get', 'iso_3166_1']], -1],
					'hsl(5, 37%, 50%)',
					'white'
				]);
				map.setPaintProperty('admin-0-boundary-disputed', 'line-width', [
					'case',
					['!=', ['index-of', countryISO, ['get', 'iso_3166_1']], -1],
					2,
					1
				]);

				// country borders (on ocean)
				map.setPaintProperty('countries-borders', 'line-color', [
					'case',
					['==', ['get', 'iso_3166_1'], countryISO],
					'hsl(5, 37%, 50%)', // Color when hovered
					'rgba(0,0,0,0)' // Default color
				]);
			});
	
			map.on('mouseout', 'countries-join', (data) => {
				document.getElementById("country_regionPane").innerHTML=''
				map.setPaintProperty('countries-borders', 'line-color', 'rgba(0,0,0,0)');			
                map.setPaintProperty('admin-0-boundary', 'line-color', 'white');
				map.setPaintProperty('admin-0-boundary', 'line-width', 1)
				map.setPaintProperty('admin-0-boundary-disputed', 'line-color', 'white');
				map.setPaintProperty('admin-0-boundary-disputed', 'line-width', 1)            
			});
		}	
	},100)
} // end runCountryQuery()

function runRegionQuery(search = null) {
	console.log('runRegionQuery()')
	runLayerQuery(search)

	setTimeout(() => {
		setCircleLegend()
		showRegionLabels()
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
		
		const matchExpression = ['match', ['get', 'Cal_Region']];
		var maxVal = Math.max(...Object.values(regionCountList));
		for (const region in regionCountList){
			var regionCount = regionCountList[region]
			if(regionCount != 0){
				scaledCount = mapNumRange(regionCount, 0, maxVal, 0, 255)
				const thisRed = (scaledCount/1.5) 
				const thisGreen = (scaledCount) + 50
				const thisBlue = (scaledCount/1.25 ) + 10
				var rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
				if(region == 'Global'){
					rgbColor = 'rgba(0,0,0,0)'
				}
				matchExpression.push(region, rgbColor)
			}
		}
		matchExpression.push('rgb(200, 200, 200)')
		console.log(matchExpression)
		map.setPaintProperty('Calendar Map Regions', 'fill-color', matchExpression)
	

		// hover features for regions
		if(document.getElementById('showRegionCB').checked == true){
			map.on('mousemove', 'Calendar Map Regions', (data) => {
				// console.log(data)
				// countryISO = data.features[0].properties.iso_3166_1
				regionName = data.features[0].properties.Cal_Region
				var eventCount = regionCountList[regionName]
				if(eventCount == null){
					eventCount=0
				}
				content2 = "<h5>"
				+ eventCount + " events in "+ regionName +" matching current filter<br>"
				// + "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.name_lng + "</b></a><br>"
				// + "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a></h5>";
	
				document.getElementById("country_regionPane").innerHTML=content2;
			})
	
			map.on('mouseout', 'Calendar Map Regions', (data) => {
				document.getElementById("country_regionPane").innerHTML=''
			});
		}
		
	},100)

} // end runRegionQuery()


// returns the value of an array with ket arg
function searchValueByKey(key, array) {
    // Iterate over the array of objects
    for (let i = 0; i < array.length; i++) {
        const obj = array[i];
        // Check if the key exists in the current object
        if (key in obj) {
            // Return the value if the key is found
            return obj[key];
        }
    }
    // Return null if the key is not found
    return null;
}

// these three functions are all for enabling or disabling the hover feature on data circle points
function pointHover(dataPoint) {
	// console.log('dataPoint', dataPoint.features[0])
	activityDetails(dataPoint.features[0])        
	map.getCanvas().style.cursor = 'pointer';
}
function enableEventHover(){
	map.on('mouseenter', 'nsrc-info', pointHover)
	map.on('mouseleave', 'nsrc-info', () => {
		map.getCanvas().style.cursor = 'default'
	})
}
function disableEventHover() {
    map.off('mouseenter', 'nsrc-info', pointHover);
	map.off('mouseover', 'nsrc-info', pointHover);
    map.off('mouseleave', 'nsrc-info', pointHover);

}

// language selection boxes
var englishBox = document.getElementById("English")
var spanishBox = document.getElementById("Spanish")
var frenchBox = document.getElementById("French")
var chineseBox = document.getElementById("Chinese")
var otherBox = document.getElementById("Other")

var today = new Date()

var virtualButton = document.getElementById('remoteCB')
var inPersonButton = document.getElementById('inPersonCB')
var streamingBox = document.getElementById('streamingCB')

var cityButton = document.getElementById('cityButton')

// function to check if feature property is within the timeline bounds
function checkDate(fromDate, currentDate, toDate){
	fromDate = new Date(fromDate).getTime()
	toDate = new Date(toDate).getTime()
	currentDate = new Date(currentDate).getTime()
	// console.log("vars =", fromDate, '<=', currentDate, '<=', toDate)
	return (fromDate <= currentDate && currentDate <= toDate)
}

// functions below disable or enable the language checkboxes
function disableLanguage(){
	// document.getElementById("Button").disabled = true
	document.getElementById("English").disabled = true;
	document.getElementById("Spanish").disabled = true;
	document.getElementById("French").disabled = true;
	document.getElementById("Chinese").disabled = true;
	document.getElementById("Other").disabled = true;
}
function enableLanguage(){
	document.getElementById("English").disabled = false;
	document.getElementById("Spanish").disabled = false;
	document.getElementById("French").disabled = false;
	document.getElementById("Chinese").disabled = false;
	document.getElementById("Other").disabled = false;
}

// functions below disable or enable event type buttons
function disableEventTypes(){
	document.getElementById('remoteCB').disabled = true
	document.getElementById('allCB').disabled = true
	document.getElementById('tbdCB').disabled = true
}
function enableEventTypes(){
	document.getElementById('remoteCB').disabled = false
	document.getElementById('allCB').disabled = false
	document.getElementById('tbdCB').disabled = false
}


function buildTextSearch(sql, search){
    keyword = search;
    
    if (agType == 'city'){
        // aggregation level is "city"
        var sql_tmpl = sql + " AND to_tsvector('english', title) || to_tsvector('english', country) || to_tsvector('english', location_label) || to_tsvector('english', city) || to_tsvector('english', language1) || to_tsvector('english', language2 || to_tsvector('english', language3) || to_tsvector('english', other_language))";
        
        // THIS IS POSTGRESQL THE @@ PART 
	   sql_tmpl += " @@ plainto_tsquery('english', '{{keyword}}')";
	   sql_tmpl += " ORDER BY Random() LIMIT 10000";
        
    } else if (agType == 'country'){
        // aggregation level is "country"
        var sql_tmpl = sql + " AND to_tsvector('english', title) || to_tsvector('english', W.country) || to_tsvector('english', location_label) || to_tsvector('english', city) || to_tsvector('english', language1) || to_tsvector('english', language2 || to_tsvector('english', language3) || to_tsvector('english', other_language))";
        
        // THIS IS POSTGRESQL THE @@ PART 
	   sql_tmpl += " @@ plainto_tsquery('english', '{{keyword}}') ";
    }
		
	var keyword_clean = keyword.replace(/[;:\"!@#$%^&\*\(\)\[\]\{\}\?\+\/\\=]/g, "");
	var keyword_clean_sql = keyword_clean.replace(/\'/g, "''")
	var keyword_sql = sql_tmpl.replace("{{keyword}}", keyword_clean_sql); //replaces in search string
	document.getElementById('keyword').value = keyword_clean;
    
    return keyword_sql;
}

function buildRegionQuery() {
	// build the region SQL statements joined by "OR"s
	var sql = "(region = '" + regionSelectionList[0] + "'";
	if (regionSelectionList.length > 1) {
		for (i = 1; i < regionSelectionList.length; i++) {
			sql = sql + " OR region = '" + regionSelectionList[i] + "'";
		}
	}
	return sql + ")";
}

function buildLanguageQuery() {
	var sql =''
	if ($('#Other').prop('checked')){
			sql += "language1 NOT IN ('English', 'Spanish','Chinese (Traditional)','French')"
		
		}
	if (sql.length > 0 ){
		sql += "OR"
	}
	// build the language aka type SQL statements joined by "OR"s
		sql += "(language1 = '" + languageSelectionList[0] + "'";
		if (languageSelectionList.length > 1) {
			for (i = 1; i < languageSelectionList.length; i++) {
				sql = sql + " OR language1 = '" + languageSelectionList[i] + "'";
			}
		}

	
 	return sql + ")";
}

// TIME handlers //
function buildTimeQuery() {
	var sql = "";
	if (calStartDate != null && calEndDate != null) {
		var thisStartDate = "DATE'" + calStartDate + "'";
		// console.log(thisStartDate);
		var thisEndDate = "DATE'" + calEndDate + "'";
		var sql = " date_begin >" + thisStartDate + " AND date_begin < " + thisEndDate;
		activityDataset.setQuery(sqlActivities);
	} else if (calStartDate != null) {
		var thisStartDate = "DATE'" + calStartDate + "'";
		var sql = " date_begin >" + thisStartDate;
	} else if (calEndDate != null) {
		var thisEndDate = "DATE'" + calEndDate + "'";
		var sql = " date_begin <" + thisEndDate;
	}
	// run the query
	return sql;
};
//End time handlers //

//TEXT SEARCH HANDLER//
function setKeyword() {
	var keyword = $('#keyword').val();
	console.log(keyword)
	if (keyword == "") {
		return;
	}
    
    //"maintain filters" NOT checked, reset the selection graphs
    if (!document.getElementById("resetWidgets").checked) {
        resetLayerQueryR();
        //resetLayerQueryA();
        resetLayerQueryT();
        resetLayerQueryL();
        resetLayerQueryType();
    }
        // run search
    
    if(agType == "city" ){
		console.log('here at setKeyword')
		runLayerQuery(keyword); // run the activity layer query 
	} else if(agType == "country" ){
		console.log('here at agType==country', keyword)
		runCountryQuery(keyword); // run the country query
	} else if(agType == "region"){
		runRegionQuery(keyword); // run the region query
	}
};
//  Second client that doesn't refresh, just for base layers
// Add all the layers to the client in the desired order
// client2.addLayers([stateBorderLayer, regionsLayer, oceanLayer, stateLayer, countryBoundLayer, countryBorderLayer, regionsLabelLayer]);//



//    showCities(); // check if cities should be visible or not
// showRegionsF(); // check if regions should be visible or not
// showCountry(); // check if activities by county should be visible or not

// Group all the layers on the client as tiles and add them to the map object. 
//    var baseLayers = client2.getLeafletLayer(); // get it as a leaflet layer
//       note:  noWrap requires Carto.js 4.0.9 (?)
// var baseLayers = client2.getLeafletLayer({
// 	noWrap: true, // no effect(?)
// 	bounds: [
// 		[-90, -160],
// 		[90, 160]
// 	]
// }); // get it as a leaflet layer without wrap 
// baseLayers.addTo(map); // add it to the map
//console.log(actLayer); //look at the content.  
// add the activity layer to the client and add to map
// client.addLayers([activityLayer,countryFillLayer,regionFillLayer]);
// //client.addLayer(activityLayer);
// client.getLeafletLayer({
// 	noWrap: true, // no effect(?)
// 	bounds: [
// 		[-90, -160],
// 		[90, 160]
// 	]
// }).addTo(map);
// for highlights. is empty at first.
//    client3.addLayer(highlightLayer); 
//    client3.getLeafletLayer().addTo(map);  

// Add dataviews for highcharts queries to client
// client.addDataview(activityTypesDataview); // for highcharts
// client.addDataview(numberOfActivities); // for count label
// //client.addDataview(activityBycountry);
// client.addDataview(regionsDataview);  // for highcharts
// client.addDataview(numberOfCountryActivities ); // for count label
// client.addDataview(numberOfRegionActivities ); // for count label

// var input = document.getElementById("keyword");
// input.addEventListener("keyup", function(event) {
// 	if (event.keyCode === 13) {
// 		event.preventDefault();
// 		document.getElementById("searchButton").onclick();
// 	}
// });
// From BOX(-179.5 -89.9,179.3 82.3) to bounds object


function parseExtent(extent) {
	const floatRegex = /-?[0-9]\d*(\.\d+)?/g;
	const matches = extent.match(floatRegex);
	var w, s, e, n;
	w = (Number.parseFloat(matches[0]) > 160) ? 160 : Number.parseFloat(matches[0])
	w = (w < -140) ? -140 : w
	e = (Number.parseFloat(matches[2]) > 160) ? 160 : Number.parseFloat(matches[2])
	e = (e < -140) ? -140 : e
	s = (Number.parseFloat(matches[1]) > 90) ? 90 : Number.parseFloat(matches[1])
	s = (s < -60) ? -60 : s
	n = (Number.parseFloat(matches[3]) > 90) ? 90 : Number.parseFloat(matches[3])
	n = (n < -90) ? -90 : n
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
// report zoom changes for debugging
map.on("zoomend", function(){
	zoomLev = map.getZoom();
	// console.log(zoomLev); // debugging
});


// initial aggregation value
var agType = "city"    

/// working with Pikaday date picker    https://github.com/Pikaday/Pikaday
var aStartDate;
var start_timepicker = new Pikaday({
	field: document.getElementById('startdatetimepicker'),
	//defaultDate: moment().toDate(), // uses today
	defaultDate: new Date('1990, 01, 01'),
	firstDay: 0,
	setDefaultDate: true,
	//minDate: moment().toDate(),  // uses today
	// below is the old data
	// minDate: new Date('1980, 01, 01'),

	// earliest date in data
	minDate: new Date('1995, 06, 18'),
	maxDate: moment().add(10,'years').toDate(),
	yearRange: [1980, 2100],
	showTime: true,
	format: 'MMMM Do, YYYY',
	autoClose: false,
	use24hour: false,
	onSelect: function() {
		console.log('start_timePicker')
		// moment date formatting https://momentjs.com/docs/#/displaying/format/
		// var thisDate = document.createTextNode(this.getMoment().format('Do MMMM YYYY') + ' '); // use to print or log
		aStartDate = this.getMoment();
		//document.getElementById('selected').innerHTML = aStartDate.format('YYYY-MM-DD');
		calStartDate = aStartDate.format('YYYY-MM-DD');
		if(agType == "city" ){
			runLayerQuery(); // run the activity layer query 
		} else if(agType == "country" ){

			runCountryQuery(); // run the country query
		} else if(agType == "region"){
			runRegionQuery(); // run the region query
		}

	},
	onClose:function() {
		// set date picker
		document.forms["date_switch"]["specified"].checked=true;
	}
});

// start_timepicker.setDate(moment().toDate()) // force it to today set as page loads
//start_timepicker.setDate(Date('2000, 01, 01')) // force it to Jan 1 2000 as page loads

var aEndDate;
var end_timepicker = new Pikaday({
	field: document.getElementById('enddatetimepicker'),
	defaultDate: moment().add(10,'years').toDate(),
	firstDay: 0,
	setDefaultDate: true,
	minDate: new Date('1980, 01, 01'),
	maxDate: moment().add(10,'years').toDate(),
	yearRange: [1980, 2100],
	showTime: false,
	format: 'MMMM Do, YYYY',
	autoClose: false,
	use24hour: false,
	onSelect: function() {
		console.log('at end TimePicker')
		// moment date formatting https://momentjs.com/docs/#/displaying/format/
		aEndDate = this.getMoment();
		// document.getElementById('selected').innerHTML = aDate.format('Do MMMM YYYY');
		calEndDate = aEndDate.format('YYYY-MM-DD');
		// console.log('cal end', calEndDate)
		if(agType == "city" ){
			runLayerQuery(); // run the activity layer query 
		} else if(agType == "country" ){
			runCountryQuery(); // run the country query
		} else if(agType == "region"){
			runRegionQuery(); // run the region query
		}
		
	},
	onClose:function() {
		// set date picker
		document.forms["date_switch"]["specified"].checked=true;
	}
});

//reset time when the page loads
//resetLayerQueryT()

function updateLanguageFilter(){
	languageSelectionList = [];
	$("input:checkbox[name=language_switch]:checked").each(function() { 
		if ($(this).val() != "Other") {
			// console.log($(this).val())
			languageSelectionList.push($(this).val()); 
		}
     }); 
                

	//var datastring = $("#language_switch").serializeArray();
	// console.log(languageSelectionList) // debugging
	if(agType == "city" ){
			runLayerQuery(); // run the activity layer query 
		} else if(agType == "country" ){
			runCountryQuery(); // run the country query
		} else if(agType == "region"){
			runRegionQuery(); // run the region query
		}
}

// set boxes (fight firefox cache)
resetLayerQueryL();

function updateIPValue(){
	eventType = $('input[name="virtual_switch"]:checked').val();
	// console.log(eventType) // debugging
	if(eventType == "inPerson"){
		// if event is "in person" enable the streaming box
        $('input[id="streamingCB"]').prop('disabled', false);
    }
    else{
        $('input[id="streamingCB"]').prop('disabled', 'disabled');
    }
	if(agType == "city" ){
			runLayerQuery(); // run the activity layer query 
		} else if(agType == "country" ){
			runCountryQuery(); // run the country query
		} else if(agType == "region"){
			runRegionQuery(); // run the region query
		}
}

function updateAgValue(){
	agType = $('input[name="aggregation_switch"]:checked').val();
	// console.log(agType) // debugging
    $('#keyword').val(''); //replace string in search box
	if(agType == "city" ){
		runLayerQuery(); // run the activity layer query 
		document.getElementById("hoverInstruction").innerHTML = ("Hover over events for details")
		document.getElementById("country_regionPane").style.display="none";//get rid of last hover
		document.getElementById("country_regionPane").innerHTML="";
		document.getElementById("aggregationlegend").style.display="none";//hide legend
		map.setLayoutProperty('Region Labels', 'visibility', 'visible')
		map.setFilter('Region Labels', ['!=', ['get', 'name'], 'Global']);
		map.setLayoutProperty('countries-join', 'visibility', 'none')
		map.setPaintProperty("Calendar Map Regions", 'fill-color', [
			"match",
			[
				"get",
				"Cal_Region"
			],
			[
				"Africa"
			],
			"#c3acba",
			[
				"Europe"
			],
			"#F9CCA8",
			[
				"Latin America/Caribbean islands"
			],
			"#efd492",
			[
				"North America"
			],
			"#8ac9c1",
			[
				"Asia/Australia/Pacific"
			],
			"#bbb794",
			[
				"Middle East"
			],
			"#f2b1a0",
			"rgba(224, 224, 224, 0)"
		])
		map.setLayoutProperty('Region Borders Top', 'visibility', 'visible')
		map.setLayoutProperty('Region Borders Mid', 'visibility', 'visible')
		map.setLayoutProperty('Region Borders Bottom', 'visibility', 'visible')

		showCircles()
		document.getElementById('showRegions').checked = true
		showRegionsF()
		enableLanguage()
		clearRegionLabels()

	} else if(agType == "country" ){
		console.log('country query at updateAGvalue()')
		runCountryQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Hover over a country for link to table of events")
		document.getElementById("country_regionPane").style.display="block";//get rid of last hover
        document.getElementById("country_regionPane").innerHTML="";//get rid of last hover
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend
		map.setLayoutProperty('Region Labels', 'visibility', 'none')
		map.setFilter('Region Labels', ['!=', ['get', 'name'], 'Global']);
		map.setLayoutProperty('Region Borders Top', 'visibility', 'none')
		map.setLayoutProperty('Region Borders Mid', 'visibility', 'none')
		map.setLayoutProperty('Region Borders Bottom', 'visibility', 'none')
		map.setLayoutProperty('Region Borders', 'visibility', 'none')
		map.setLayoutProperty('countries-join', 'visibility', 'visible')
		hideCircles()
		disableLanguage()
		clearRegionLabels()
		// disableEventHover()

	} else if(agType == "region" ){
		runRegionQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Hover over a region for link to table of events")
		document.getElementById("country_regionPane").style.display="block";
        document.getElementById("country_regionPane").innerHTML="";//get rid of last hover
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend
		// regionsLabelLayer.hide();
		hideCircles()
	    disableLanguage()
		map.setLayoutProperty('countries-join', 'visibility', 'none')		
		map.setLayoutProperty('Region Labels', 'visibility', 'visible')
		map.setLayoutProperty('Region Borders Top', 'visibility', 'none')
		map.setLayoutProperty('Region Borders Mid', 'visibility', 'none')
		map.setLayoutProperty('Region Borders Bottom', 'visibility', 'none')
		map.setLayoutProperty('Region Borders', 'visibility', 'none')

		// showRegionLabels()

	}
	// showCountry();
	
	 	// if event is "in person" enable the streaming box
 //        $('input[id="streamingCB"]').prop('disabled', false);
 //    }
 //    else{
 //        $('input[id="streamingCB"]').prop('disabled', 'disabled');
 //   }
    //runLayerQuery();

}

function updateDateFilter(){
	console.log('updateDateFilter()')
	//check with type of date range is selected
	val = $('input[name="date_switch"]:checked').val();
	switch(val) {
		  case 'past':
		    start_timepicker.setDate('1815-01-01') // dates will be capped by calpicker's "datemin"
		    end_timepicker.setDate(moment().toDate())
		    break;
		  case 'future':
		    start_timepicker.setDate(moment().toDate())
			// console.log(start_timepicker)
		    end_timepicker.setDate('2215-01-01') // dates will be capped by calpicker's "datemax"
			break;
		  case 'all':
		    start_timepicker.setDate('1815-01-01') // dates will be capped by calpicker's "datemin"
		    end_timepicker.setDate('2215-01-01') // dates will be capped by calpicker's "datemax"
			break;
		  case 'specified':
		    //start_timepicker.setDate('2015-01-01')
		    //end_timepicker.setDate('2015-01-01')
		    break;
		  default:
		    // code block
		}
}

function getRegionCode(val){
//	console.log(val)
	switch(val.trim()){
		case 'Africa': 
			return 'AF';
			break;
		case 'Asia/Australia/Pacific': 
			return 'AP';
			break;
		case 'Asia': 
			return 'AP';
			break;
		case 'Oceania': 
			return 'AP';
			break;
		case 'Antarctica': 
			return 'AQ';
			break;
		case 'Europe': 
			return 'EU';
			break;
		case 'Central America and Caribbean': 
			return 'LAC';
			break;
		case 'Latin America/Caribbean Islands': 
			return 'LAC';
			break;
		case 'South America': 
			return 'LAC';
			break;
		case 'North America': 
			return 'NA';
			break;
		case 'Global': 
			return 'GL';
			break;
		case 'Middle East': 
			return 'ME';
			break;	
	}
}