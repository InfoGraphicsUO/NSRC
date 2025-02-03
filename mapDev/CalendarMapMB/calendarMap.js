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
var regionsColors = [getRegionColor["Asia/Australia/Pacific"], getRegionColor["Europe"], getRegionColor["Africa"], getRegionColor["North America"], getRegionColor["Global"], getRegionColor["Latin America/Caribbean islands"], getRegionColor["Middle East"]]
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
							var series = this.series;
							for (var i = 0; i < series.data.length; i++) {
								var point = series.data[i];
								if (!regionSelectionList.includes(point.name)) { // if not selected
									point.update({
										color: '#CCCCCC'
									}); // make grey
								} else {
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
mapboxgl.accessToken = 'pk.eyJ1IjoiZGxlZ2c0OCIsImEiOiJjbHBpcjhucDkwMXp5MmxvdXZ4OTA3ajIzIn0.VrClHW1R9SYZLfcmTzvrLA';
var map = new mapboxgl.Map({
    container: 'map', // container ID
    style: 'mapbox://styles/dlegg48/clpirxpev007601q1crlyb3xj', // style URL
    projection: "naturalEarth",
	attributionControl: false,
    zoom: 1, // starting zoom
	preserveDrawingBuffer: true
});
map.setMinZoom(1);
map.getCanvas().style.cursor = 'default'
map.dragRotate.disable();

// initilizer for JSON data
var eventDataJSON;
// // list of OTHER languages (not part of main 4)
var otherLanguages = []
// array of country codes and count of events
var countryCountList = []
// array of virtual events (location labels with 'Virtual' in them)
var virtualEvents = [] 
// array of streaming events (location labels with 'Streaming' in them)
var streamingEvents = []
// test array for country coloring (copied from countryCountList)
var countryTest = [
    {
        "US": 239
    },
    {
        "CA": 36
    },
    {
        "MY": 40
    },
    {
        "CH": 32
    },
    {
        "ZA": 42
    },
    {
        "JP": 63
    },
    {
        "GH": 14
    },
    {
        "TG": 2
    },
    {
        "BR": 18
    },
    {
        "NP": 24
    },
    {
        "TH": 90
    },
    {
        "UG": 12
    },
    {
        "LK": 16
    },
    {
        "IN": 40
    },
    {
        "EC": 6
    },
    {
        "KR": 14
    },
    {
        "SN": 13
    },
    {
        "NL": 52
    },
    {
        "FJ": 20
    },
    {
        "GB": 125
    },
    {
        "PE": 4
    },
    {
        "CR": 3
    },
    {
        "CM": 5
    },
    {
        "BT": 18
    },
    {
        "BD": 31
    },
    {
        "MZ": 3
    },
    {
        "VE": 4
    },
    {
        "FR": 15
    },
    {
        "TW": 24
    },
    {
        "KI": 2
    },
    {
        "VN": 17
    },
    {
        "KE": 17
    },
    {
        "AU": 53
    },
    {
        "TN": 7
    },
    {
        "HR": 7
    },
    {
        "EG": 12
    },
    {
        "QA": 4
    },
    {
        "MX": 13
    },
    {
        "NZ": 37
    },
    {
        "CN": 26
    },
    {
        "TR": 6
    },
    {
        "IE": 18
    },
    {
        "SE": 22
    },
    {
        "IT": 37
    },
    {
        "GT": 2
    },
    {
        "WS": 6
    },
    {
        "MA": 13
    },
    {
        "SG": 36
    },
    {
        "NG": 30
    },
    {
        "PK": 19
    },
    {
        "TO": 9
    },
    {
        "BE": 6
    },
    {
        "RU": 14
    },
    {
        "DE": 43
    },
    {
        "GR": 11
    },
    {
        "BH": 7
    },
    {
        "MU": 5
    },
    {
        "PH": 44
    },
    {
        "GY": 1
    },
    {
        "ID": 39
    },
    {
        "CZ": 20
    },
    {
        "PT": 7
    },
    {
        "PR": 6
    },
    {
        "EE": 3
    },
    {
        "CK": 3
    },
    {
        "FI": 16
    },
    {
        "SV": 1
    },
    {
        "SB": 5
    },
    {
        "AR": 9
    },
    {
        "AT": 7
    },
    {
        "ES": 13
    },
    {
        "JO": 7
    },
    {
        "BW": 4
    },
    {
        "NA": 1
    },
    {
        "KW": 2
    },
    {
        "VU": 12
    },
    {
        "PL": 16
    },
    {
        "MR": 1
    },
    {
        "AE": 21
    },
    {
        "LS": 3
    },
    {
        "BI": 1
    },
    {
        "ET": 4
    },
    {
        "MG": 1
    },
    {
        "DO": 3
    },
    {
        "TZ": 13
    },
    {
        "JE": 1
    },
    {
        "PA": 6
    },
    {
        "GA": 2
    },
    {
        "PF": 1
    },
    {
        "CL": 3
    },
    {
        "PG": 8
    },
    {
        "DK": 14
    },
    {
        "CO": 8
    },
    {
        "LB": 7
    },
    {
        "BJ": 3
    },
    {
        "SA": 6
    },
    {
        "AN": 2
    },
    {
        "RW": 12
    },
    {
        "AS": 2
    },
    {
        "NO": 7
    },
    {
        "BO": 2
    },
    {
        "LC": 2
    },
    {
        "FM": 1
    },
    {
        "HK": 19
    },
    {
        "TBD": 53
    },
    {
        "OM": 3
    },
    {
        "NC": 6
    },
    {
        "SI": 7
    },
    {
        "GM": 2
    },
    {
        "UA": 5
    },
    {
        "TT": 3
    },
    {
        "BF": 1
    },
    {
        "TD": 4
    },
    {
        "CI": 5
    },
    {
        "KH": 17
    },
    {
        "MN": 12
    },
    {
        "CD": 3
    },
    {
        "UY": 3
    },
    {
        "SD": 9
    },
    {
        "BB": 4
    },
    {
        "MK": 1
    },
    {
        "LA": 10
    },
    {
        "MM": 17
    },
    {
        "ZM": 6
    },
    {
        "BZ": 2
    },
    {
        "NI": 1
    },
    {
        "MW": 1
    },
    {
        "CF": 1
    },
    {
        "CW": 4
    },
    {
        "DZ": 2
    },
    {
        "BN": 3
    },
    {
        "BG": 3
    },
    {
        "TV": 2
    },
    {
        "DM": 1
    },
    {
        "DJ": 1
    },
    {
        "KZ": 2
    },
    {
        "SZ": 2
    },
    {
        "AZ": 1
    },
    {
        "RO": 10
    },
    {
        "IR": 5
    },
    {
        "RS": 5
    },
    {
        "BS": 1
    },
    {
        "AM": 6
    },
    {
        "CG": 3
    },
    {
        "GU": 3
    },
    {
        "HU": 3
    },
    {
        "JM": 2
    },
    {
        "AL": 5
    },
    {
        "LU": 8
    },
    {
        "HN": 1
    },
    {
        "MV": 2
    },
    {
        "MO": 2
    },
    {
        "ME": 1
    },
    {
        "BY": 1
    },
    {
        "SK": 1
    },
    {
        "TK": 2
    },
    {
        "TJ": 1
    },
    {
        "MH": 1
    },
    {
        "BA": 1
    },
    {
        "IS": 1
    },
    {
        "GE": 2
    },
    {
        "NR": 1
    },
    {
        "AO": 5
    },
    {
        "(Virtual)": 73
    },
    {
        "ZZ": 3
    },
    {
        "SO": 1
    },
    {
        "UZ": 2
    },
    {
        "AF": 1
    },
    {
        "KG": 1
    }
]
// var for array of region count, built up as {'North America':15, 'Africa': 23, etc}
var regionCounts = []

$.getJSON('https://pages.uoregon.edu/infographics/dev/NSRC/data/workshops.geojson', function(data){
	eventDataJSON = data
})

// var baseLng = 10
// var baseLat = 10
// // setTimeout for eventDataJSON to load fully [lng, lat]
// setTimeout(() => {
// 	eventDataJSON.features.sort((a, b) => {
// 		const cityA = a.properties.city.toLowerCase();
// 		const cityB = b.properties.city.toLowerCase();
// 		return cityA.localeCompare(cityB);
// 	});
// 	console.log('eventDataJSON after sort',eventDataJSON);

// 	// set initial base lng and lat to first object of geoJSON
// 	// baseLng = eventDataJSON.features[0].geometry.coordinates[0]
// 	// baseLat = eventDataJSON.features[0].geometry.coordinates[1]

// 	for(value in eventDataJSON.features){
// 		var activity = eventDataJSON.features[value]
// 		// console.log(activity) // logs full geoJSON object
// 		currentLng = activity.geometry.coordinates[0]
// 		currentLat = activity.geometry.coordinates[1]
// 		// console.log('Base coordinates:', baseLng, baseLat)
// 		// console.log('Current coordinates:', currentLng, currentLat)

// 		if(currentLng != 0 && currentLat != 0){
// 			if((currentLng == baseLng) && (currentLat == baseLat)){
// 				// console.log('Matching lng and lat! shift here', activity.properties.city)
// 			} else {
// 				// console.log('Change base lng/lat!', activity.properties.city)
// 				baseLng = currentLng
// 				baseLat = currentLat
// 			}
// 		}
// 	}

// }, 500);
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
		// console.log(activity) // logs full geoJSON object
		
		// var city = activity.properties.city
		// console.log('base city =',city, activity.geometry.coordinates)
		// if(city.includes(',')){
		// 	var sliceIdx = city.indexOf(",");
		// 	console.log('sliced =',city.slice(0, sliceIdx), activity.geometry.coordinates)
		// }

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

	// console.log('jsonData after sort and shift', jsonData)

	map.getSource('nsrcInfo').setData({type: 'FeatureCollection', features: jsonData})
	// console.log('source after moveChips()', map.getSource('nsrcInfo'))

}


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
	// sorting event values array from low to high
	countryTest.sort(function(a, b) {
		// Accessing the value of each object
		var valueA = Object.values(a)[0];
		var valueB = Object.values(b)[0];
		// Comparing the values
		return valueA - valueB;
	});

    map.addControl(new mapboxgl.AttributionControl({
        customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '            
    }));
	var attribution = document.querySelector('.mapboxgl-ctrl-attrib')
	attribution.id = 'tesatgsd'
	attribution.classList.add('legend')
	

	// add geojson data for events
	map.addSource('nsrcInfo', {
		type: 'geojson',
		data: 'https://pages.uoregon.edu/infographics/dev/NSRC/data/workshops.geojson'
	})
	map.addLayer({
		'id': 'nsrc-info',
		'type': 'circle',
		'source': 'nsrcInfo',
		// 'cluster': true,
		'paint': {
		//   'circle-radius': 4,
			'circle-radius': [
				'interpolate', ['linear'], ['zoom'],
					1, 4, 
					8, 10
			],
			'circle-stroke-width': 1,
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

	
	
	// set the intial date on load to today
	start_timepicker.setDate(moment().toDate())

	// load region data onto highcharts
	$.getJSON('https://pages.uoregon.edu/infographics/dev/NSRC/data/workshops.geojson', function(data){
		console.log(data)
		// storing data in this global variable
		// eventDataJSON = data

		// counters for region graph
		var africaCount = 0, asiaCount = 0, naCount = 0, latinCount = 0, europeCount = 0, mideastCount = 0, globalCount = 0;


		// loop for counters and other languages list
		for(var eventData in data.features){
			// placeholder dictionary value for appending to countryCountList
			var dict = {}
			var splitLocationString = data.features[eventData].properties.location_label.split(', ')
			// var countryCode = data.features[eventData].properties.location_label.split(', ')
			var countryCode = splitLocationString[splitLocationString.length - 1]
			// console.log(countryCode)
			var locationLabel = data.features[eventData].properties.location_label

			// some of the data has no location data, below conditional for virutal & streaming events. Nothing is done with streaming at the moment 02/26/24
			if(countryCode.length > 7){
				// logs all virtual and streaming location labels
				// console.log(data.features[eventData].properties.location_label)
				newCode = countryCode.split(' ')
				countryCode = newCode[0]
				if (locationLabel.includes('Virtual')){
					if( !(virtualEvents.includes(locationLabel)) ){
						virtualEvents.push(locationLabel)
					}
				}
				if(locationLabel.includes('Streaming')){
					if( !(streamingEvents.includes(locationLabel)) ){
						streamingEvents.push(locationLabel)
					}
				}
			}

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

			// iterate the existing countryCode key value
			if(countryCountList.some(obj => countryCode in obj)){
				// console.log("here")
				var countryDict = countryCountList.find(obj => obj.hasOwnProperty(countryCode))
				countryDict[countryCode]++
			}
			// else if country code doesn't exist, set key and val
			else{
				// console.log(countryCode)
				dict = {
					[countryCode]: 1
				}
				countryCountList.push(dict)
			}
			// this creates [{US:1}, {CA:1}]
			// dict = {
			// 	[countryCode]: 1
			// }

		} // end for loop

		// console.log("country list after loop",countryCountList)

		// Create regions array and data for regions graph
		regionArray = [["Africa", africaCount], ["Asia/Australia/Pacific", asiaCount], ["North America", naCount], ["Latin America/Caribbean islands", latinCount], ["Europe", europeCount], ["Middle East", mideastCount], ["Global", globalCount]]
		regionArray.sort(function(a, b) {
		  return b[1] - a[1]
		})
		refreshRegionsWidget(regionArray)

		// load number of events (upcoming on load)
		// $("#activity-count-result").text(Math.floor(eventDataJSON.features.length)); // set count of data loaded in
	}) // End getJSON function


	// trials of country filter cholorapleth
	map.addSource('countries', {
		type: 'vector',
		url: 'mapbox://mapbox.country-boundaries-v1'
	})


	// BELOW CODE: will map out countries and thier event value to green rgb layer.
	const matchExpression = ['match', ['get', 'iso_3166_1']];
	for (const row of countryTest){
		// console.log(row)
		for(const key in row){
			// console.log(row[key])
			// console.log(key)

			maxVal = 239 // to do: get new maxVal
			scaledCount = mapNumRange(row[key], 0, maxVal, 0, 255)
			const thisRed = (scaledCount/1.5) 
			const thisGreen = (scaledCount) + 50
			const thisBlue = (scaledCount/1.25 ) + 10
			const rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`

			// redVal = testColor/3
			// greenVal = testColor+50
			// blueVal = (testColor+20)/4
			// // const rgbColor = `rgb(${testColor}/3, ${testColor+50}, ${testColor+20}/4)` 
			// const rgbColor = `rgb(${testColor}, ${testColor+50}, ${testColor+20})` 

			// const rgbColor = `rgb(${redVal}, ${greenVal}, ${testColor+20})` 

			matchExpression.push(key, rgbColor)
			
			// Add text label for each country
			// map.addLayer({
			// 	'id': `${key}-label`, // Unique ID for the layer
			// 	'type': 'symbol',
			// 	'source': 'countries',
			// 	'source-layer': 'country_boundaries',
			// 	'layout': {
			// 		'text-field': ['to-string', testColor], // Display the country code and testColor value
			// 		'text-size': 12,
			// 		'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
			// 		'text-radial-offset': 0.5,
			// 		'text-justify': 'auto'
			// 	},
			// 	'paint': {
			// 		'text-color': 'black'
			// 	},
			// 	'filter': ['==', 'iso_3166_1', key]
			// });
		}
	}
	matchExpression.push('rgb(200, 200, 200)')

	const WORLDVIEW = 'US'
	const worldview_filter = [ "all", [ "==", ["get", "disputed"], "false" ], [ "any", [ "==", "all", ["get", "worldview"] ], [ "in", WORLDVIEW, ["get", "worldview"] ] ] ];

	map.addLayer(
		{
		'id': 'countries-join',
		'type': 'fill',
		'source': 'countries',
		'source-layer': 'country_boundaries',
		'paint': {
			'fill-color': matchExpression
		},
		'layout': {
			'visibility': 'none'
		},
		'filter': worldview_filter
		},
		'admin-1-boundary-bg'
	);

})  // End map.on load


function setCircleLegend(){
	circValues=[]
	// console.log('countryTest at setCircleLegend()', countryTest)
	try{
		maxVal = Object.values(countryTest[countryTest.length-1])
		if(agType == 'region'){
			// console.log('REGION at set circle legend')
			maxval = Object.values(regionCounts[regionCounts.length-1])
		}
		maxVal = maxVal[0]
	} catch (error){
		console.log('error in setCircleLegend()')
		maxval = 0
	}
	// console.log('maxVal at setCircleLegend()', maxVal)
	minVal = 1 // unused right now, should always be 0?
	quarterVal = Math.round(maxVal*.25)
	halfVal = Math.round(maxVal*.50)
	threeQuarterVal = Math.round(maxVal*.75)
	// circValues is an empty list of integers, initialized on a scale using active json data and rgb.
	circValues.push(mapNumRange(1, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(quarterVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(halfVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(threeQuarterVal, 0, maxVal, 0, 255))
	circValues.push(mapNumRange(maxVal, 0, maxVal, 0, 255))
	// console.log('circValues after pushing', circValues)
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
	map.setPaintProperty('nsrc-info', 'circle-stroke-width', 1)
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

// -------------------------------------- Saving this leaflet code for reference -> port to mapbox? ------------------------------------------
// var circle = L.circle([-20, 0], {
// 	color: 'transparent',
// 	fillColor: 'transparent',
// 	fillOpacity: 0,
// 	radius: 1
// }).addTo(map);
// var customOptions = {
// 	autoClose: false,
// 	className: 'welcomePopup'
// }
// new pane so welcome popups tays over other popups
// map.createPane('welcome');
// map.getPane('welcome').style.zIndex = 999999; // standard popup pane in Z-index 700

// get firefox version to check for 
// var thisBRowser = navigator.userAgent.indexOf("Firefox");
// var match = navigator.userAgent.match(/Firefox\/([0-9]+)\./);
// var ver = match ? parseInt(match[1]) : 0;
// if (thisBRowser > 0 && ver == 64) {
// 	circle.bindPopup("<h4>It looks like your Firefox is out of date. The map filter tools may not work correctly.<br>Please restart Firefox to update to the latest version.</h4>").openPopup();
// } else {
// 	circle.bindPopup('<h3>Map info and instructions</h3><h4><p><b>Hover</b> over points for individual event details.</p><p><b>Filter</b> events shown on the map by selecting a start and end <b>date</b> or by clicking on the <b>language</b> and <b>region</b> graph bars.</p><p>To filter based on multiple attributes, hold down <small><b>SHIFT</b></small> then click multiple bars from the graphs.</p><p>Return to these instructions by clicking <i class="fa fa-info-circle infoButton"></i>.</p></h4>', customOptions)
// 	if (!L.Browser.mobile) { // open the welcome window on desktop only
// 		//circle.openPopup();
// 	}
// }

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
	regionsChart.series[0].setData(regionsVar, true);
	// console.log("here 3");
};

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
	  map.setLayoutProperty('Region fills', 'visibility', 'visible')
	} 
	else {
	  console.log("hide")
	  map.setLayoutProperty('Region fills', 'visibility', 'none')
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

// // function clears the countryTest/countryCountList array, repopulates it with info based on filters
function updateEventCounts() {
	console.log('update event counts')
    // Perform queries based on filters
	// map.setLayoutProperty('nsrc-info', 'visibility', 'visible')
	// runLayerQuery()

	countryTest = []
    var filtered = map.queryRenderedFeatures({ layers: ['nsrc-info'] });
	console.log('features', filtered)

    // Calculate counts for each country
    filtered.forEach(function(feature) {
        var countryCode = feature.properties.country.toUpperCase();
		// console.log(countryCode)

		if(countryTest.some(obj => countryCode in obj)){
			// console.log("here")
			var countryDict = countryTest.find(obj => obj.hasOwnProperty(countryCode))
			countryDict[countryCode]++
		}
		// else if country code doesn't exist, set key and val
		else{
			// console.log(countryCode)
			dict = {
				[countryCode]: 1
			}
			countryTest.push(dict)
		}
    });

	countryTest.sort(function(a, b) {
		// Accessing the value of each object
		var valueA = Object.values(a)[0];
		var valueB = Object.values(b)[0];
		// Comparing the values
		return valueA - valueB;
	});

    console.log('countryTest at end of updateEventCounts() =', countryTest);
	// map.setLayoutProperty('nsrc-info', 'visibility', 'none')
}

const regionLabelCoords = [
	{'North America': [-142.00, 41.00]},
	{'Latin America/Caribbean islands': [-97.700255, -18.688333]},
	{'Europe': [-22.607843, 46.237454]},
	{'Africa': [-10.679806, -5.465903]},
	{'Asia/Australia/Pacific': [138.0, 19.0]},
	{'Middle East': [63.0, 2.50]}
]

const regionTextLayerIDS = [
	'North America_count',
	'Latin America/Caribbean islands_count',
	'Europe_count',
	'Africa_count',
	'Asia/Australia/Pacific_count',
	'Middle East_count'
]

function clearRegionLabels(){
	console.log('clearRegionLabels()')
	for(var i=0;i<regionTextLayerIDS.length;i++){
		try{
			console.log(regionTextLayerIDS[i])
			map.removeLayer(regionTextLayerIDS[i])
			map.removeSource(regionTextLayerIDS[i])
		} catch(err){
			console.log('layer not found')
		}
	} 
}

// function will place text labels on the map with region counts when the region button is selected
function showRegionLabels(){
	console.log('showRegionLabels()')
	console.log('regionCounts in showLabels', regionCounts)
	clearRegionLabels()

	for(var i =0; i<regionCounts.length; i++){
		var regionGroup = regionCounts[i]
		// region name like North America, Africa, etc
		var regionKey = Object.keys(regionGroup)[0]
		console.log(regionKey)
		// var regionCount = searchValueByKey()
		var coords = searchValueByKey(regionKey, regionLabelCoords)
		var regionCount = searchValueByKey(regionKey, regionCounts)
		console.log('regionCount', regionCount)
		map.addLayer({
			'id': regionKey + '_count',
			'type': 'symbol',
			'source': {
				'type': 'geojson',
				'data': {
					'type': 'FeatureCollection',
					'features': [{
						'type': 'Feature',
						'geometry': {
							'type': 'Point',
							'coordinates': coords // Update with desired coordinates
						},
						'properties': {
							'text': regionKey +'\n' + regionCount // Initial text
						}
					}]
				}
			},
			'layout': {
				'text-field': ['get', 'text'],
				'text-size': 14
			}
		});
	}
}

// var filteredTester

function runLayerQuery(search = null) {
	// map.getSource('nsrcInfo').setData('https://pages.uoregon.edu/infographics/dev/NSRC/data/workshops.geojson')
	// console.log("run layer query", map.getSource('nsrcInfo'))

	if(cityButton.checked && document.getElementById('showCountryCB').checked == false && document.getElementById('showRegionCB').checked == false){
		console.log('at RLQ event hover')
		enableEventHover()
	}
	else{
		console.log('at RLW disable hover')
		disableEventHover()
	}

	if(streamingBox.checked == true){
		diableEventTypes()
	} else if (streamingBox.checked == false){
		enableEventTypes()
	}


	$('#keyword').val(''); //replace string in search box
	document.getElementById("eventPane").style.display="none";//get rid of last hover
	document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	if(search != null){
		console.log(search)
	}
	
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
		// console.log("initial langselectList", languageSelectionList)
		// if Other box is checked, include those languages in filter
		otherBox = document.getElementById('Other')
		if(otherBox.checked && languageSelectionList.length < 10){
		// console.log('other box checked')
			languageSelectionList = languageSelectionList.concat(otherLanguages)
			// console.log("NEW LIST", languageSelectionList)
		}
		console.log("lang list getting concatted", languageSelectionList)
		languageFilter = ['in', 'language1'].concat(languageSelectionList)
		activityFilter.push(languageFilter)
	}
	// adding From start date to filter
	if(calStartDate != null){
		startDateFilter = [">=", "date_begin"].concat(calStartDate)
		activityFilter.push(startDateFilter)  
	}
	// adding To end date to filter
	if(calEndDate != null){
		endDateFilter = ["<=", "date_end"].concat(calEndDate)
		activityFilter.push(endDateFilter)
	}
	// handler for virtual event type
	if (virtualButton.checked == true){
		// console.log('virtal events')
		virtualFilter = ["in", 'location_label'].concat(virtualEvents)
		activityFilter.push(virtualFilter)
	}
	// handler for In person event type
	if(inPersonButton.checked == true){
		inPersonFilter = ["!in", 'location_label'].concat(virtualEvents)
		activityFilter.push(inPersonFilter)
	}
	// handler for streaming checkbox
	if(streamingBox.checked == true){
		streamingFilter = ['in', 'location_label'].concat(streamingEvents)
		activityFilter.push(streamingFilter)
	}
	// handler for location search
	if(search != null){
		// locationFilter = ["in", "location_label", search]

		// code that follows the structure of above filters (should be used if maintain filters is on)
		// locationFilter = ['in', "Seattle", ['string', ['get', 'location_label']]]
		// activityFilter.push(locationFilter)

		// code will ignore previous filters, only filter on substring
		// map.setFilter('nsrc-info', ['in', search, ['string', ['get', 'location_label']]])
		textFilter =    
		['any',
			['==', 'city', search],
			['==', 'country', search.toUpperCase()],
			['==', 'location_label', search],
		]

		// add activity end date to filter condition
		activityFilter.push(textFilter)
  
	}
	console.log(activityFilter)
    map.setFilter('nsrc-info', activityFilter)

	// below experssion will show events with Seattle, Washington, US location
	// activityFilter.push(['in', 'location_label', 'Seattle, Washington, US'])

	// WORKING setFilter that works as intended
	// console.log("activity Filter", activityFilter)
	// map.setFilter('nsrc-info', activityFilter)

	// below code gets Seattle events to show! and any substring ex: Sea (case sensitive)
	// map.setFilter('nsrc-info', ['in', "Seattle", ['string', ['get', 'location_label']]])

	// for getting activity count number
	let filteredFeatures = eventDataJSON.features.filter(function (feature) {
		eventStartDate = feature.properties.date_begin
		
		// if NO language box is checked
		if(englishBox.checked == false && spanishBox.checked == false && frenchBox.checked == false && chineseBox.checked == false && otherBox.checked == false){
			return 0
		}
		// if the virtual event type is selected
		if(virtualButton.checked == true){
			// console.log('virtual is checked for count')
			if(calEndDate==null){
				return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
			}
			return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
		}
		// if the streaming event type is checked
		if(streamingBox.checked == true){
			// console.log('virtual is checked for count')
			if(calEndDate==null){
				return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
			}
			return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
		}
		// should only trigger on load
		if(regionSelectionList.length == 0 && languageSelectionList.length == 0){
			if(calEndDate == null){
				return checkDate(calStartDate, eventStartDate, '2100-12-31')
			}
			else{
				return checkDate(calStartDate, eventStartDate, calEndDate)
			}
		}
		// if no regions are selected (filter on langs and date)
		if (regionSelectionList.length == 0){
			console.log('no regions')
			if(calEndDate == null){
				return languageSelectionList.includes(feature.properties.language1) && checkDate(calStartDate, eventStartDate, '2100-12-31')
			}
			return languageSelectionList.includes(feature.properties.language1) && checkDate(calStartDate, eventStartDate, calEndDate)
		}
		// if no languages are selected (only triggers with region interactivity while the page is loaded and lang list len = 0)
		if (languageSelectionList.length == 0){
			console.log("no langs")
			if(calEndDate == null){
				return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, '2100-12-31')
			}
			else{
				return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, calEndDate)
			}
		}
		// main conditional where both the lang list and regions are interacted with.
		else{
			// console.log("ELSE DO ALL")
			if(calEndDate == null){
				console.log('null calEndDate')
				return regionSelectionList.includes(feature.properties.region) && languageSelectionList.includes(feature.properties.language1) && checkDate(calStartDate, eventStartDate, '2100-12-31')
			}
			else{
				console.log("ELSE with calEndDate")
				return regionSelectionList.includes(feature.properties.region) && languageSelectionList.includes(feature.properties.language1) && checkDate(calStartDate, eventStartDate, calEndDate)
			}
		}  
	}); // End of filtered features 
	$("#activity-count-result").text(Math.floor(filteredFeatures.length));


	let filteredTester = structuredClone(filteredFeatures)
	moveChips(filteredTester)
	
};

function runCountryQuery(search = null) {
	console.log('country query')
	runLayerQuery()

	setTimeout(() => {
		updateEventCounts()
		setCircleLegend()
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
		// for getting activity count number
		let filteredFeatures = eventDataJSON.features.filter(function (feature) {
			eventStartDate = feature.properties.date_begin		
			// if the virtual event type is selected
			if(virtualButton.checked == true){
				// console.log('virtual is checked for count')
				if(calEndDate==null){
					return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
			}
			// if the streaming event type is checked
			if(streamingBox.checked == true){
				// console.log('virtual is checked for count')
				if(calEndDate==null){
					return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
			}
			// should only trigger on load
			if(regionSelectionList.length == 0){
				// console.log('here on load')
				if(calEndDate == null){
					return checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				else{
					return checkDate(calStartDate, eventStartDate, calEndDate)
				}
			}
			// triggers if regionSelectionList list is populated
			else {
				console.log("no langs")
				if(calEndDate == null){
					return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				else{
					return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, calEndDate)
				}
			}
		}); // End of filtered features 
		$("#activity-count-result").text(Math.floor(filteredFeatures.length));
		// BELOW CODE: creates match expression for the correct coloring of countries on the country filter, based on region.
		// if countryCountList/countryTest is changed dynamically, base coloring off of it.
		console.log('countryTest before loop at runCountryQuery()', countryTest)
		const matchExpression = ['match', ['get', 'iso_3166_1']];
		for (const row of countryTest){
			// console.log(row)
			for(const key in row){
				// console.log(row[key])
				// console.log(key)
				maxVal = Object.values(countryTest[countryTest.length-1])
				maxVal = maxVal[0]
				// console.log(maxVal)
				// maxVal = 239 // to do: get new maxVal
				scaledCount = mapNumRange(row[key], 0, maxVal, 0, 255)
				const thisRed = (scaledCount/1.5) 
				const thisGreen = (scaledCount) + 50
				const thisBlue = (scaledCount/1.25 ) + 10
				const rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
				matchExpression.push(key, rgbColor)
			}
		}
		matchExpression.push('rgb(200, 200, 200)')
		console.log('runCountryQuery matchEx =', matchExpression)
		map.setPaintProperty('countries-join', 'fill-color', matchExpression)
		if(document.getElementById('showCountryCB').checked == true){
			// disableEventHover()
			// console.log('while loop')
			map.on('mouseenter', 'countries-join', (data) => {
				// console.log(data)
				// console.log(data.features[0])
				countryISO = data.features[0].properties.iso_3166_1
				countryName = data.features[0].properties.name_en
				console.log(countryISO)
				var eventCount = searchValueByKey(countryISO.toString(), countryTest)
				if(eventCount == null){
					eventCount=0
				}
				console.log(eventCount)
				
				content2 = "<h4><img width='30' src='https://nsrc.org/nsrc_images/flags/" + countryISO.toUpperCase() 
				+ ".gif' onerror='this.onerror=null;'> "
				+ countryName + "</h4><h5>"
				+ eventCount + " events in "+ countryName +" matching current filter<br>"
				// + "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.name_lng + "</b></a><br>"
				// + "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a></h5>";
	
				document.getElementById("country_regionPane").innerHTML=content2;
			});
	
			map.on('mouseout', 'countries_join', (data) => {
				document.getElementById("country_regionPane").innerHTML=''
			});
		}	
	},100)


	// everything at this point in original position, if setTimeout testing goes bad
	// updateEventCounts()
	// setCircleLegend()
	// document.getElementById("eventPane").style.display="none";//get rid of last hover
	// document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	// // for getting activity count number
	// let filteredFeatures = eventDataJSON.features.filter(function (feature) {
	// 	eventStartDate = feature.properties.date_begin		
	// 	// if the virtual event type is selected
	// 	if(virtualButton.checked == true){
	// 		// console.log('virtual is checked for count')
	// 		if(calEndDate==null){
	// 			return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
	// 	}
	// 	// if the streaming event type is checked
	// 	if(streamingBox.checked == true){
	// 		// console.log('virtual is checked for count')
	// 		if(calEndDate==null){
	// 			return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
	// 	}
	// 	// should only trigger on load
	// 	if(regionSelectionList.length == 0){
	// 		// console.log('here on load')
	// 		if(calEndDate == null){
	// 			return checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		else{
	// 			return checkDate(calStartDate, eventStartDate, calEndDate)
	// 		}
	// 	}
	// 	// triggers if regionSelectionList list is populated
	// 	else {
	// 		console.log("no langs")
	// 		if(calEndDate == null){
	// 			return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		else{
	// 			return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, calEndDate)
	// 		}
	// 	}
	// }); // End of filtered features 
	// $("#activity-count-result").text(Math.floor(filteredFeatures.length));
	// // BELOW CODE: creates match expression for the correct coloring of countries on the country filter, based on region.
	// // if countryCountList/countryTest is changed dynamically, base coloring off of it.
	// console.log('countryTest before loop at runCountryQuery()', countryTest)
	// const matchExpression = ['match', ['get', 'iso_3166_1']];
	// for (const row of countryTest){
	// 	// console.log(row)
	// 	for(const key in row){
	// 		// console.log(row[key])
	// 		// console.log(key)
	// 		maxVal = Object.values(countryTest[countryTest.length-1])
	// 		maxVal = maxVal[0]
	// 		// console.log(maxVal)
	// 		// maxVal = 239 // to do: get new maxVal
	// 		scaledCount = mapNumRange(row[key], 0, maxVal, 0, 255)
	// 		const thisRed = (scaledCount/1.5) 
	// 		const thisGreen = (scaledCount) + 50
	// 		const thisBlue = (scaledCount/1.25 ) + 10
	// 		const rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
	// 		matchExpression.push(key, rgbColor)
	// 		// Add text label for each country
	// 		// map.addLayer({
	// 		// 	'id': `${key}-label`, // Unique ID for the layer
	// 		// 	'type': 'symbol',
	// 		// 	'source': 'countries',
	// 		// 	'source-layer': 'country_boundaries',
	// 		// 	'layout': {
	// 		// 		'text-field': ['to-string', testColor], // Display the country code and testColor value
	// 		// 		'text-size': 12,
	// 		// 		'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
	// 		// 		'text-radial-offset': 0.5,
	// 		// 		'text-justify': 'auto'
	// 		// 	},
	// 		// 	'paint': {
	// 		// 		'text-color': 'black'
	// 		// 	},
	// 		// 	'filter': ['==', 'iso_3166_1', key]
	// 		// });
	// 	}
	// }
	// matchExpression.push('rgb(200, 200, 200)')
	// // console.log('runCountryQuery matchEx =', matchExpression)
	// map.setPaintProperty('countries-join', 'fill-color', matchExpression)
	// if(document.getElementById('showCountryCB').checked == true){
	// 	// disableEventHover()
	// 	// console.log('while loop')
	// 	map.on('mouseenter', 'countries-join', (data) => {
	// 		// console.log(data)
	// 		// console.log(data.features[0])
	// 		countryISO = data.features[0].properties.iso_3166_1
	// 		countryName = data.features[0].properties.name_en
	// 		console.log(countryISO)
	// 		var eventCount = searchValueByKey(countryISO.toString(), countryTest)
	// 		if(eventCount == null){
	// 			eventCount=0
	// 		}
	// 		console.log(eventCount)
			
	// 		content2 = "<h4><img width='30' src='https://nsrc.org/nsrc_images/flags/" + countryISO.toUpperCase() 
	// 		+ ".gif' onerror='this.onerror=null;'> "
	// 		+ countryName + "</h4><h5>"
	// 		+ eventCount + " events in "+ countryName +" matching current filter<br>"
	// 		// + "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.name_lng + "</b></a><br>"
	// 		// + "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a></h5>";

	// 		document.getElementById("country_regionPane").innerHTML=content2;
	// 	});

	// 	map.on('mouseout', 'countries_join', (data) => {
	// 		document.getElementById("country_regionPane").innerHTML=''
	// 	});
	// }	

} // end runCountryQuery()

function runRegionQuery(search = null) {
	console.log('runRegionQuery()')
	runLayerQuery()

	setTimeout(() => {
		regionCounts = []
		var filtered = map.queryRenderedFeatures({ layers: ['nsrc-info'] });
		console.log('features', filtered)
	
		// Calculate counts for each region
		filtered.forEach(function(feature) {
			var regionCode = feature.properties.region;
			// console.log(regionCode)
	
			if((regionCounts.some(obj => regionCode in obj)) && regionCode != "" && regionCode != "Global"){
				// console.log("here")
				var regionDict = regionCounts.find(obj => obj.hasOwnProperty(regionCode))
				regionDict[regionCode]++
			}
			// else if country code doesn't exist, set key and val
			else{
				// console.log(regionCode)
				if(regionCode!="" && regionCode!="Global"){
					dict = {
						[regionCode]: 1
					}
					regionCounts.push(dict)
				}
			}
		});
		regionCounts.sort(function(a, b) {
			// Accessing the value of each object
			var valueA = Object.values(a)[0];
			var valueB = Object.values(b)[0];
			// Comparing the values
			return valueA - valueB;
		});
		console.log('regionCounts array =',regionCounts)
		setCircleLegend()
		showRegionLabels()
	
	
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
		
		const matchExpression = ['match', ['get', 'Cal_Region']];
		for (const row of regionCounts){
			// console.log(row)
			for(const key in row){
				// console.log(row[key])
				// console.log(key)
				maxVal = Object.values(regionCounts[regionCounts.length-1])
				maxVal = maxVal[0]
				// console.log(maxVal)
				// maxVal = 239 // to do: get new maxVal
				scaledCount = mapNumRange(row[key], 0, maxVal, 0, 255)
				const thisRed = (scaledCount/1.5) 
				const thisGreen = (scaledCount) + 50
				const thisBlue = (scaledCount/1.25 ) + 10
				const rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
				matchExpression.push(key, rgbColor)
			}
		}
		matchExpression.push('rgb(200, 200, 200)')
		console.log('runRegionQuery() matchEx =', matchExpression)
		map.setPaintProperty('Region fills', 'fill-color', matchExpression)
	
	
		// hover features for regions
		if(document.getElementById('showRegionCB').checked == true){
			map.on('mouseenter', 'Region fills', (data) => {
				console.log(data)
				// countryISO = data.features[0].properties.iso_3166_1
				regionName = data.features[0].properties.Cal_Region
				var eventCount = searchValueByKey(regionName, regionCounts)
				if(eventCount == null){
					eventCount=0
				}
				content2 = "<h5>"
				+ eventCount + " events in "+ regionName +" matching current filter<br>"
				// + "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.name_lng + "</b></a><br>"
				// + "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a></h5>";
	
				document.getElementById("country_regionPane").innerHTML=content2;
			})
	
			map.on('mouseout', 'Region fills', (data) => {
				document.getElementById("country_regionPane").innerHTML=''
			});
		}
	
		//set activity count number
		let filteredFeatures = eventDataJSON.features.filter(function (feature) {
			eventStartDate = feature.properties.date_begin		
			// if the virtual event type is selected
			if(virtualButton.checked == true){
				// console.log('virtual is checked for count')
				if(calEndDate==null){
					return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
			}
			// if the streaming event type is checked
			if(streamingBox.checked == true){
				// console.log('virtual is checked for count')
				if(calEndDate==null){
					return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
			}
			// should only trigger on load
			if(regionSelectionList.length == 0){
				// console.log('here on load')
				if(calEndDate == null){
					return checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				else{
					return checkDate(calStartDate, eventStartDate, calEndDate)
				}
			}
			// triggers if regionSelectionList list is populated
			else {
				console.log("no langs")
				if(calEndDate == null){
					return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, '2100-12-31')
				}
				else{
					return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, calEndDate)
				}
			}
		}); 
		$("#activity-count-result").text(Math.floor(filteredFeatures.length));
	
	},100)

	// Everything here in the original place, testing for setTimeout
	// regionCounts = []
	// var filtered = map.queryRenderedFeatures({ layers: ['nsrc-info'] });
	// console.log('features', filtered)

    // // Calculate counts for each region
    // filtered.forEach(function(feature) {
    //     var regionCode = feature.properties.region;
	// 	// console.log(regionCode)

	// 	if((regionCounts.some(obj => regionCode in obj)) && regionCode != "" && regionCode != "Global"){
	// 		// console.log("here")
	// 		var regionDict = regionCounts.find(obj => obj.hasOwnProperty(regionCode))
	// 		regionDict[regionCode]++
	// 	}
	// 	// else if country code doesn't exist, set key and val
	// 	else{
	// 		// console.log(regionCode)
	// 		if(regionCode!="" && regionCode!="Global"){
	// 			dict = {
	// 				[regionCode]: 1
	// 			}
	// 			regionCounts.push(dict)
	// 		}
	// 	}
    // });
	// regionCounts.sort(function(a, b) {
	// 	// Accessing the value of each object
	// 	var valueA = Object.values(a)[0];
	// 	var valueB = Object.values(b)[0];
	// 	// Comparing the values
	// 	return valueA - valueB;
	// });
	// console.log('regionCounts array =',regionCounts)
	// setCircleLegend()
	// showRegionLabels()


	// document.getElementById("eventPane").style.display="none";//get rid of last hover
	// document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	
	// const matchExpression = ['match', ['get', 'Cal_Region']];
	// for (const row of regionCounts){
	// 	// console.log(row)
	// 	for(const key in row){
	// 		// console.log(row[key])
	// 		// console.log(key)
	// 		maxVal = Object.values(regionCounts[regionCounts.length-1])
	// 		maxVal = maxVal[0]
	// 		// console.log(maxVal)
	// 		// maxVal = 239 // to do: get new maxVal
	// 		scaledCount = mapNumRange(row[key], 0, maxVal, 0, 255)
	// 		const thisRed = (scaledCount/1.5) 
	// 		const thisGreen = (scaledCount) + 50
	// 		const thisBlue = (scaledCount/1.25 ) + 10
	// 		const rgbColor  = `rgb(${thisRed}, ${thisGreen},${thisBlue})`
	// 		matchExpression.push(key, rgbColor)
	// 	}
	// }
	// matchExpression.push('rgb(200, 200, 200)')
	// console.log('runRegionQuery() matchEx =', matchExpression)
	// map.setPaintProperty('Region fills', 'fill-color', matchExpression)


	// // hover features for regions
	// if(document.getElementById('showRegionCB').checked == true){
	// 	map.on('mouseenter', 'Region fills', (data) => {
	// 		console.log(data)
	// 		// countryISO = data.features[0].properties.iso_3166_1
	// 		regionName = data.features[0].properties.Cal_Region
	// 		var eventCount = searchValueByKey(regionName, regionCounts)
	// 		if(eventCount == null){
	// 			eventCount=0
	// 		}
	// 		content2 = "<h5>"
	// 		+ eventCount + " events in "+ regionName +" matching current filter<br>"
	// 		// + "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.name_lng + "</b></a><br>"
	// 		// + "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a></h5>";

	// 		document.getElementById("country_regionPane").innerHTML=content2;
	// 	})

	// 	map.on('mouseout', 'Region fills', (data) => {
	// 		document.getElementById("country_regionPane").innerHTML=''
	// 	});
	// }

	// //set activity count number
	// let filteredFeatures = eventDataJSON.features.filter(function (feature) {
	// 	eventStartDate = feature.properties.date_begin		
	// 	// if the virtual event type is selected
	// 	if(virtualButton.checked == true){
	// 		// console.log('virtual is checked for count')
	// 		if(calEndDate==null){
	// 			return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		return virtualEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
	// 	}
	// 	// if the streaming event type is checked
	// 	if(streamingBox.checked == true){
	// 		// console.log('virtual is checked for count')
	// 		if(calEndDate==null){
	// 			return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		return streamingEvents.includes(feature.properties.location_label) && checkDate(calStartDate, eventStartDate, calEndDate)
	// 	}
	// 	// should only trigger on load
	// 	if(regionSelectionList.length == 0){
	// 		// console.log('here on load')
	// 		if(calEndDate == null){
	// 			return checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		else{
	// 			return checkDate(calStartDate, eventStartDate, calEndDate)
	// 		}
	// 	}
	// 	// triggers if regionSelectionList list is populated
	// 	else {
	// 		console.log("no langs")
	// 		if(calEndDate == null){
	// 			return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, '2100-12-31')
	// 		}
	// 		else{
	// 			return regionSelectionList.includes(feature.properties.region) && checkDate(calStartDate, eventStartDate, calEndDate)
	// 		}
	// 	}
	// }); 
	// $("#activity-count-result").text(Math.floor(filteredFeatures.length));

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
function diableEventTypes(){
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


		map.setLayoutProperty('activitylabels', 'visibility', 'visible')
		map.setLayoutProperty('countries-join', 'visibility', 'none')
		map.setPaintProperty("Region fills", 'fill-color', [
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

		showCircles()
		document.getElementById('showRegions').checked = true
		showRegionsF()
		enableLanguage()
		clearRegionLabels()
		// enableEventHover()

	} else if(agType == "country" ){
		console.log('country query at updateAGvalue()')
		runCountryQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Hover over a country for link to table of events")
		document.getElementById("country_regionPane").style.display="block";//get rid of last hover
        document.getElementById("country_regionPane").innerHTML="";//get rid of last hover
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend
		map.setLayoutProperty('activitylabels', 'visibility', 'none')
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
		map.setLayoutProperty('activitylabels', 'visibility', 'none')

		showRegionLabels()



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