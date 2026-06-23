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
			  // console.log(regionSpace)
			  regions += '-' + regionSelectionList[regionSpace] + '-'
			}
		  }
		
		  if(calEndDate == null){
			L.innerHTML = "<center><h4>Upcoming Events</h4></center>" + calStartDate + " to " + calEndDate +"<br><h6><b>Region Filters:</b></h6>"+ regions +"<h6><b>Activity Filters:</b></h6>" 
		  }
		  else{
			L.innerHTML = "<center><h4>Upcoming Events</h4></center>" + calStartDate + " to " + calEndDate +"<br><h6><b>Region Filters:</b></h6>"+ regions +"<h6><b>Activity Filters:</b></h6>" 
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

				// link.href=map.getCanvas().toDataURL()
				var filename = buildExportFilename(fileType);
				if (fileType == 'png') {
					link.download = filename;
					link.click();
				}
				else {
					var pdf = new jsPDF({
						orientation: 'landscape',
						unit: 'px',
						format: [tempcanvas.width/1.7, tempcanvas.height/1.7]
				})
						pdf.addImage(link.href, 'PNG', 0, 0, tempcanvas.width/1.7, tempcanvas.height/1.7);
					pdf.save(filename);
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
	$('#keyword').on('keydown', function(event) {
		if (event.key === 'Enter') {
			event.preventDefault();
			setKeyword();
		}
	});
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

const defaultRegionFill = [
	"match",
	[
		"get",
		"Cal_Region"
	],
	[
		"Africa"
	],
	"hsl(323, 16%, 85%)",
	[
		"Europe"
	],
	"hsl(27, 87%, 88%)",
	[
		"Latin America/Caribbean islands"
	],
	"hsl(43, 74%, 85%)",
	[
		"North America"
	],
	"hsl(173, 37%, 85%)",
	[
		"Asia/Australia/Pacific"
	],
	"hsl(54, 22%, 85%)",
	[
		"Middle East"
	],
	"hsl(12, 76%, 85%)",
	"rgba(224, 224, 224, 0)"
]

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
// console.log(regionsColors)
// Highcharts code
var baseLanguages = ['English', 'Spanish', 'French', 'Chinese']
var languageSelectionList = []; // empty list, so all events (no clause) by default
var regionSelectionList = []; // empty list, so all events (no clause) by default
var calStartDate = '1995-06-18';
var calEndDate = moment().add(10,'years').format('YYYY-MM-DD');
var eventType = "all"; // all events (no clause) by default
var sqlActivities1 = $('#sql_template1').html();
var sqlActivities2 = $('#sql_template2').html();
var sqlActivities = sqlActivities1 + sqlActivities2;

var username = 'infographics';
var previousPoint = null;
var currentHoverFeature = ""

// home extent  
var lat = 0;
var lng = 0; // -40 for activity map
var zoom = 0.6971;
// if (L.Browser.mobile) {
// 	var lng = 0;
// 	zoom = 0;
// }

const mapNumRange = (num, inMin, inMax, outMin, outMax) =>
((num - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;

const polygonCountFillColors = {
	fallback: 'rgb(223, 223, 223)',
	palette: ['#dbfca4', '#bcde85', '#98bf58', '#77a133', '#5d851c', '#5c8c0f']
};
const countryCentroidData = 'https://cdn.jsdelivr.net/gh/gavinr/world-countries-centroids@v1/dist/countries.geojson';
const countryCountLabelLayer = 'Country Count Labels'; // mapbox streets label layer for counts
const countryCountCentroidLabelLayer = 'Country Count Labels Centroids'; // custom centroid layer for counts
const countryCountLabelZoomSwitch = 1;
var countryNameLabelLayers = [];

function countToPaletteFill(count, maxCount, palette = polygonCountFillColors.palette) {
	if (maxCount <= 0) {
		return palette[0]
	}
	const normalizedCount = count / maxCount
	const paletteIndex = Math.min(palette.length - 1, Math.floor(normalizedCount * palette.length))
	return palette[paletteIndex]
}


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
						// console.log('click on regionsChart')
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
							// console.log('HERE')
							var series = this.series;
							// console.log(series.data)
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
							// console.log('at regions chart')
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

mapboxgl.accessToken = "pk.eyJ1IjoiaW5mb2dyYXBoaWNzIiwiYSI6ImNqaTR0eHhnODBjeTUzdmx0N3U2dWU5NW8ifQ.fVbTCmIrqILIzv5QGtVJ2Q"
var styleLink = 'mapbox://styles/infographics/cm7maxf67007j01sm2sqi13nw'

var map = new mapboxgl.Map({
    container: 'map',
    style: styleLink,
	attributionControl: false,
    zoom: zoom, // starting zoom (globals set earlier)
	preserveDrawingBuffer: true
});
map.setMinZoom(0.6);
map.getCanvas().style.cursor = 'default'
map.dragRotate.disable();
map.on('mousedown', () => {
	map.getCanvas().style.cursor = 'grabbing';
});
map.on('mouseup', () => {
	map.getCanvas().style.cursor = 'default';
});



// // initilizer for JSON data
// var eventDataJSON;
// // list of OTHER languages (not part of main 4)
var otherLanguages = []
// array of country codes and count of events
var countryCountList
// var for array of region count, built up as {'North America':15, 'Africa': 23, etc}
var regionCountList

// initilizer for JSON data  create otherLanguages list
var dataSourceLink = 'https://nsrc.org/mapdata/nsrc_activities.json'     
$.getJSON(dataSourceLink, function(data){
	eventDataJSON = data

	for(var eventData in data.features){
		var lang1 = data.features[eventData].properties.language1
		// if language1 is an 'Other', add to otherLanguages list 
		if(lang1 != "English" && lang1 != "Spanish" && lang1 != "French" && lang1 != "Chinese (Traditional)"){
			if( !(otherLanguages.includes(lang1)) ){
				otherLanguages.push(lang1)
			}
		}
	}
})

// make copy of data in eventDataJSON, create otherLanguages list
// $.getJSON(dataLink, function(data){
// 	eventDataJSON = data
// 	for(var eventData in data.features){
// 		var lang1 = data.features[eventData].properties.language1
// 		// if language1 is an 'Other', add to otherLanguages list 
// 		if(lang1 != "English" && lang1 != "Spanish" && lang1 != "French" && lang1 != "Chinese (Traditional)"){
// 			if( !(otherLanguages.includes(lang1)) ){
// 				otherLanguages.push(lang1)
// 			}
// 		}
// 	}
// })

// map initialization, set limits if NOT on mobile
if (!L.Browser.mobile) {
	map.setMaxBounds([
		[-225, -90],
		[225, 75]
	]);
	// map.setMinZoom(.06);
	map.setMaxZoom(8);
}

map.on('load', () => {
	// hide global text layer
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

	// set the initial date on load to today so the map opens in Upcoming mode
	start_timepicker.setDate(moment().toDate())

	// trials of country filter cholorapleth
	map.addSource('countries', {
		type: 'vector',
		url: 'mapbox://mapbox.country-boundaries-v1',
		promoteId: 'iso_3166_1'
	})

	var countryCountLabelStyle = {
		layout: {
			'text-field': '',
			'visibility': 'none',
			'text-size': 12
		},
		paint: {
			'text-color': '#888888',
			'text-halo-color': '#ffffff',
			'text-halo-width': 1,
			'text-opacity': 1
		}
	};
	if (map.getLayer(countryCountLabelLayer)) {
		var existingCountryCountLayer = map.getLayer(countryCountLabelLayer);
		countryCountLabelStyle.layout = Object.assign({}, countryCountLabelStyle.layout, existingCountryCountLayer.layout || {}, {
			'text-field': '',
			'visibility': 'none',
			'text-size': 12
		});
		countryCountLabelStyle.paint = Object.assign({}, countryCountLabelStyle.paint, existingCountryCountLayer.paint || {});
	}
	// for zoom <1, we use this layer since mapbox streets layer gets hidden at zoom <1
	// this layer dissapears at zoom <=1, and then we use the mapbox streets layer
	// we use the mapbox streets layer because it makes it super easy to align with the country labels
	// and look generally way less jank
	map.addSource('country-centroids', {
		type: 'geojson',
		data: countryCentroidData
	})
	map.addLayer({
		'id': countryCountCentroidLabelLayer,
		'type': 'symbol',
		'source': 'country-centroids',
		'layout': countryCountLabelStyle.layout,
		'paint': countryCountLabelStyle.paint
	})
	map.on('zoom', updateCountryCountLabelVisibility);
	map.on('mousedown', () => {
		map.getCanvas().style.cursor = 'grabbing';
	});
	map.on('mouseup', () => {
		map.getCanvas().style.cursor = 'default';
	});
	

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
		'paint': {
			'fill-color': 'rgba(0,0,0,0)',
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
		'paint': {
            'line-color': 'rgba(0,0,0,0)', 
            'line-width': 4
        },
		'filter': worldview_filter
		},
		'countries-join'
	);

	map.addLayer(
		{
		'id': 'countries-hover-outline',
		'type': 'line',
		'source': 'countries',
		'source-layer': 'country_boundaries',
		'paint': {
			'line-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 1, 0],
			'line-color': 'hsl(35, 100%, 50%)', 
			'line-width': 2.5
		},
		}
	);

})  // End map.on load

var dataLink = 'https://nsrc.org/mapdata/workshops.json'     
$.getJSON(dataLink, function(data){
	eventDataJSON = data
})

function setCircleLegend(){
	circValues=[]
	// console.log('countryCountList at setCircleLegend()', countryCountList)
	try{
		// seting for country filter
		if(agType == 'region'){
			// console.log('REGION TIME')
			minVal = Math.min(...Object.values(regionCountList));
			maxVal = Math.max(...Object.values(regionCountList));
		} else {
			// console.log('COUNTRY TIME', countryCountList)
			minVal = Math.min(...Object.values(countryCountList));
			maxVal = Math.max(...Object.values(countryCountList));

		}

	} catch (error){
		// console.log('error in setCircleLegend()')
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
	// console.log('circValues after pushing', circValues)
	for(var circleID in fewToMostCircles){
		circle = document.getElementById(`${fewToMostCircles[circleID]}`)
		circle.style.color = countToPaletteFill(circValues[circleID], 255, polygonCountFillColors.palette.slice(0, fewToMostCircles.length))
	}
} // end setCircleLegend

//change the details in the panel
function activityDetails(featureEvent) {
	document.getElementById("eventPane").style.display="block";
	document.getElementById("hoverInstruction").style.display="none";
	
	var data = featureEvent.properties
	//popup.setLatLng(featureEvent.latLng);
	//console.log(featureEvent.data)
	var eventCountryCode = safeUpper(data.country)
	if (eventCountryCode) {
		var eventFlag = "https://nsrc.org/nsrc_images/flags/" + eventCountryCode + ".gif"
		$("#eventFlag").attr('src', eventFlag);
	}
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
	
	$("#eventCountry").text(eventCountryCode)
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
		$("#eventLang").text(langText + ",  " + data.other_language); 	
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
	// console.log(regionsChart.series[0])
	var chartData = regionsChart.series[0].data
	chartData.forEach(region => {
		// console.log(region)
		region.update({
			color: getRegionColor[region.name]
		}); // other get color
	})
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
	// console.log('reset langs list')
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
	document.getElementById("streamingCB").disabled=true;
	const streamingOption = document.getElementById('streamingOption');
	if (streamingOption) {
		streamingOption.style.display = "none";
	}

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
	// console.log("resetting S"); // debugging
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
	if (document.getElementById('showRegions').checked == true) {
		// console.log("show regions")
		map.setLayoutProperty('Calendar Map Regions', 'visibility', 'visible')
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Region Borders')) {
				map.setLayoutProperty(layer.id, 'visibility', 'visible');
			}
		});
	} else {
		// console.log("hide regions")
		map.setLayoutProperty('Calendar Map Regions', 'visibility', 'none')
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Region Borders')) {
				map.setLayoutProperty(layer.id, 'visibility', 'none');
			}
		});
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
	// console.log('updateEventCounts()')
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
		var countryCodeTest = safeUpper(feature.properties.country)
		if (countryCodeTest) {
			if(countryTester.hasOwnProperty(countryCodeTest)){
				countryTester[countryCodeTest]++
			} else {
				countryTester[countryCodeTest] = 1
			}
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

	// console.log('regionCountList after update', regionCountList)
	// console.log('countryCountList after update', countryCountList)
}

function clearRegionLabels(){
	// console.log('clearRegionLabels()')
	map.setLayoutProperty('Region Labels', 'text-field', [
		'format',
		['get', 'name'] // Keep the original text
	]);

	map.setFilter('Region Labels', null);

}

function showRegionLabels(){
	// console.log('showRegionLabels()')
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

}

function clearCountryLabels() {
	// hide both country count label sources
	if (map.getLayer(countryCountLabelLayer)) {
		map.setLayoutProperty(countryCountLabelLayer, 'text-field', '');
		map.setLayoutProperty(countryCountLabelLayer, 'visibility', 'none');
	}
	if (map.getLayer(countryCountCentroidLabelLayer)) {
		map.setLayoutProperty(countryCountCentroidLabelLayer, 'text-field', '');
		map.setLayoutProperty(countryCountCentroidLabelLayer, 'visibility', 'none');
	}
	resetCountryNameLabelColors();
}

function showCountryLabels() {
	// update country names and count labels together
	const countryEntries = Object.entries(countryCountList || {});
	if (countryEntries.length === 0) {
		clearCountryLabels();
		return;
	}

	const countryCodeExpression = ['coalesce', ['get', 'iso_3166_1'], ['get', 'iso_3166_1_alpha_2'], ['get', 'iso_a2'], ['get', 'ISO'], ['get', 'abbr']];
	const countryCountExpression = buildCountryCountExpression(countryCodeExpression, countryEntries);
	const countryCentroidCountExpression = buildCountryCountExpression(['get', 'ISO'], countryEntries);

	const countTextField = buildCountryCountTextField(countryCountExpression);
	const centroidCountTextField = buildCountryCountTextField(countryCentroidCountExpression);

	updateCountryCountLabelLayer(countryCountLabelLayer, countTextField, countryCountExpression);
	updateCountryCountLabelLayer(countryCountCentroidLabelLayer, centroidCountTextField, countryCentroidCountExpression);
	updateCountryNameLabelColors(countryCountExpression);
	updateCountryCountLabelVisibility();
}

function buildCountryCountExpression(countryCodeExpression, countryEntries) {
	// build a match expression from the current filter counts
	const countryCountExpression = ['match', countryCodeExpression];
	countryEntries.forEach(([countryCode, count]) => {
		countryCountExpression.push(countryCode, count);
	});
	countryCountExpression.push(0);
	return countryCountExpression;
}

function buildCountryCountTextField(countryCountExpression) {
	// only show counts greater than zero
	return [
		'case',
		['>', countryCountExpression, 0],
		['format', ['to-string', countryCountExpression]],
		'' // empty string for values = 0
	];
}

function updateCountryCountLabelLayer(layerName, countTextField, countryCountExpression) {
	// apply the same count style to both count label layers
	if (!map.getLayer(layerName)) {
		return;
	}
	map.setLayoutProperty(layerName, 'text-field', countTextField);
	map.setPaintProperty(layerName, 'text-color', [
		'case',
		['>', countryCountExpression, 0],
		'#000000',
		'#888888'
	]);
	if (map.setLayerZoomRange) {
		map.setLayerZoomRange(layerName, 0, 10);
	}
	map.setPaintProperty(layerName, 'text-opacity', 1);
	map.setLayoutProperty(layerName, 'text-allow-overlap', false);
	map.moveLayer(layerName);
}

function getCountryNameLabelLayers() {
	// find mapbox country name label layers
	if (countryNameLabelLayers.length > 0) {
		return countryNameLabelLayers;
	}
	countryNameLabelLayers = map.getStyle().layers.filter(function(layer) {
		const layerId = layer.id.toLowerCase();
		return layer.type === 'symbol' &&
			layer.layout &&
			layer.layout['text-field'] &&
			layerId.includes('country') &&
			layerId.includes('label') &&
			layer.id !== countryCountLabelLayer &&
			layer.id !== countryCountCentroidLabelLayer;
	}).map(function(layer) {
		return layer.id;
	});
	return countryNameLabelLayers;
}

function updateCountryNameLabelColors(countryCountExpression) {
	// black countries have events grey countries do not
	getCountryNameLabelLayers().forEach(function(layerName) {
		map.setPaintProperty(layerName, 'text-color', [
			'case',
			['>', countryCountExpression, 0],
			'#000000',
			'#888888'
		]);
	});
}

function resetCountryNameLabelColors() {
	// reset country names outside country mode
	getCountryNameLabelLayers().forEach(function(layerName) {
		map.setPaintProperty(layerName, 'text-color', '#888888');
	});
}

function updateCountryCountLabelVisibility() {
	// use centroid counts until mapbox country labels are visible
	if (agType !== 'country') {
		clearCountryLabels();
		return;
	}
	const useCentroidLabels = map.getZoom() < countryCountLabelZoomSwitch || !map.getLayer(countryCountLabelLayer);
	if (map.getLayer(countryCountLabelLayer)) {
		map.setLayoutProperty(countryCountLabelLayer, 'visibility', useCentroidLabels ? 'none' : 'visible');
	}
	if (map.getLayer(countryCountCentroidLabelLayer)) {
		map.setLayoutProperty(countryCountCentroidLabelLayer, 'visibility', useCentroidLabels ? 'visible' : 'none');
	}
}

var countryHoverBound = false;
var regionHoverBound = false;
var eventHoverBound = false;
var currentCountryHoverISO = '';
const countryHoverPopup = new mapboxgl.Popup({
	closeButton: false,
	closeOnClick: false
});
const regionHoverPopup = new mapboxgl.Popup({
	closeButton: false,
	closeOnClick: false
});
const eventHoverPopup = new mapboxgl.Popup({
	closeButton: false,
	closeOnClick: false
});

function clearCountryHoverOutline() {
	if (map.getSource('countries') && currentCountryHoverISO) {
		map.setFeatureState(
			{ source: 'countries', sourceLayer: 'country_boundaries', id: currentCountryHoverISO },
			{ hover: false }
		);
	}
}

function showCountryHoverOutline(countryISO) {
	if (map.getSource('countries') && countryISO) {
		map.setFeatureState(
			{ source: 'countries', sourceLayer: 'country_boundaries', id: countryISO },
			{ hover: true }
		);
	}
}

function getCountryEventCount(countryISO) {
	if (!countryCountList || countryCountList[countryISO] == null) {
		return 0;
	}
	return countryCountList[countryISO];
}

function buildCountryHoverPopupHtml(countryISO, countryName, eventCount) {
	return (
		"<div class='country-hover-popup'>" +
		"<div><img width='30' src='https://nsrc.org/nsrc_images/flags/" + countryISO.toUpperCase() + ".gif' onerror='this.onerror=null;'> " + countryName + "</div>" +
		"<div>" + eventCount + " events</div>" +
		"<div>Click a country for more info</div>" +
		"</div>"
	);
}

function buildCountryPaneHtml(countryISO, countryName, regionName, eventCount) {
	return (
		"<h4><img width='30' src='https://nsrc.org/nsrc_images/flags/" + countryISO.toUpperCase() + ".gif' onerror='this.onerror=null;'> " +
		countryName + "</h4>" +
		eventCount + " events in " + countryName + " matching current filter<br>" +
		buildCountryRegionLinks(countryISO.toUpperCase(), countryName, regionName)
	);
}

function buildCountryPanePlaceholderHtml() {
	const totalEvents = $('#activity-count-result').text() || '0';
	return (
		"<h5>" + totalEvents + " total events<br>" +
		"Click a country for link to table of events</h5>"
	);
}

function updateCountryHover(featureEvent) {
	const countryFeature = featureEvent.features[0];
	const countryISO = countryFeature.properties.iso_3166_1;
	const countryName = countryFeature.properties.name_en;

	if (countryISO === 'AQ') {
		return;
	}

	if (countryISO !== currentCountryHoverISO) {
		clearCountryHoverOutline();
		currentCountryHoverISO = countryISO;
		showCountryHoverOutline(countryISO);
	}

	const eventCount = getCountryEventCount(countryISO);
	countryHoverPopup
		.setLngLat(featureEvent.lngLat)
		.setHTML(buildCountryHoverPopupHtml(countryISO, countryName, eventCount))
		.addTo(map);
	map.getCanvas().style.cursor = 'pointer';
}

function updateCountryPane(featureEvent) {
	const countryFeature = featureEvent.features[0];
	const countryISO = countryFeature.properties.iso_3166_1;
	const countryName = countryFeature.properties.name_en;
	const regionName = countryFeature.properties.region;
	const eventCount = getCountryEventCount(countryISO);
	document.getElementById('country_regionPane').innerHTML = buildCountryPaneHtml(countryISO, countryName, regionName, eventCount);
}

function showCountryPanePlaceholder() {
	const countryPane = document.getElementById('country_regionPane');
	if (countryPane) {
		countryPane.innerHTML = buildCountryPanePlaceholderHtml();
		countryPane.style.display = 'block';
	}
}

function clearCountryHover() {
	clearCountryHoverOutline();
	currentCountryHoverISO = '';
	countryHoverPopup.remove();
	map.getCanvas().style.cursor = 'default';
}

function bindCountryHoverHandlers() {
	if (countryHoverBound) {
		return;
	}

	map.on('mouseenter', 'countries-join', () => {
		map.getCanvas().style.cursor = 'pointer';
	});
	map.on('mousemove', 'countries-join', updateCountryHover);
	map.on('click', 'countries-join', updateCountryPane);
	map.on('mouseleave', 'countries-join', clearCountryHover);
	map.on('mousemove', (event) => {
		const hoveredCountries = map.queryRenderedFeatures(event.point, {
			layers: ['countries-join']
		});

		if (hoveredCountries.length === 0) {
			clearCountryHover();
		} else {
			map.getCanvas().style.cursor = 'pointer';
		}
	});
	countryHoverBound = true;
}

function updateRegionHover(featureEvent) {
	const regionFeature = featureEvent.features[0];
	const regionName = regionFeature.properties.Cal_Region;
	const regionCount = regionCountList && (
		regionCountList[regionName] ??
		regionCountList['Latin America/Caribbean islands'] ??
		0
	);
	regionHoverPopup
		.setLngLat(featureEvent.lngLat)
		.setHTML(
			"<div class='country-hover-popup'>" +
			"<div><strong>" + regionName + "</strong></div>" +
			"<div>" + regionCount + " events</div>" +
			"<div>Click for more info</div>" +
			"</div>"
		)
		.addTo(map);
	map.getCanvas().style.cursor = 'pointer';
}

function clearRegionHover() {
	regionHoverPopup.remove();
	map.getCanvas().style.cursor = 'default';
}

function updateRegionPane(featureEvent) {
	const regionFeature = featureEvent.features[0];
	const regionName = regionFeature.properties.Cal_Region;
	let eventCount = regionCountList[regionName];
	if (eventCount == null) {
		eventCount = 0;
	}

	document.getElementById('country_regionPane').innerHTML =
		"<h5>" +
		eventCount + " events in " + regionName + " matching current filter<br>" +
		"View <a href='https://nsrc.org/calendar/?region=" + (getRegionCode(regionName) || '') + "' target='_top'> table of " + getDateQueryParams().label + " events in <b>" + regionName + "</b></a></h5>";
}

function bindRegionHoverHandlers() {
	if (regionHoverBound) {
		return;
	}

	map.on('mousemove', 'Calendar Map Regions', updateRegionHover);
	map.on('click', 'Calendar Map Regions', updateRegionPane);
	map.on('mouseleave', 'Calendar Map Regions', clearRegionHover);
	regionHoverBound = true;
}

function unbindRegionHoverHandlers() {
	if (!regionHoverBound) {
		return;
	}

	map.off('mousemove', 'Calendar Map Regions', updateRegionHover);
	map.off('click', 'Calendar Map Regions', updateRegionPane);
	map.off('mouseleave', 'Calendar Map Regions', clearRegionHover);
	regionHoverBound = false;
	clearRegionHover();
}

var baseLng = 10
var baseLat = 10
const shiftFactor = 0.3 // increase total lat shift value with each successive event in a city
var shiftValue = 0.3 // latitude increase for each successive event in a city (.3, .6, .9, etc with a shiftFactor of .3)
const baseShift = 0.3

function safeLower(value) {
	return String(value ?? '').toLowerCase();
}

function safeUpper(value) {
	return String(value ?? '').toUpperCase();
}

function getDateQueryParams() {
	const val = $('input[name="date_switch"]:checked').val();
	switch (val) {
		case 'past':
			return { range: 'past', label: 'past' };
		case 'future':
			return { range: 'upcoming', label: 'upcoming' };
		case 'all':
		case 'specified':
		default:
			return { range: 'all', label: 'all' };
	}
}

function getActiveSearch() {
	// keep search text after filters rerun
	return searchTerm.length > 0 ? searchTerm[searchTerm.length - 1] : null;
}

function cleanKeyword(keyword) {
	// strip characters that break mapbox filters
	return keyword.replace(/[;:\"!@#$%^&\*\(\)\[\]\{\}\?\+\/\\=]/g, "");
}

function runCurrentAggregationQuery(search = getActiveSearch()) {
	// rerun the current location mode
	if (agType == "city" ){
		runLayerQuery(search);
	} else if(agType == "country" ){
		runCountryQuery(search);
	} else if(agType == "region"){
		runRegionQuery(search);
	}
}

function getExportDateRangeSlug() {
	// add the active date range to downloads
	const selectedRange = $('input[name="date_switch"]:checked').val();
	if (selectedRange === 'future') {
		return 'upcoming-' + calStartDate + '-to-' + calEndDate;
	}
	if (selectedRange === 'past') {
		return 'past-' + calStartDate + '-to-' + calEndDate;
	}
	if (selectedRange === 'all') {
		return 'all-dates';
	}
	return calStartDate + '-to-' + calEndDate;
}

function buildExportFilename(fileType) {
	return 'NSRCmap-' + getExportDateRangeSlug().replace(/[^a-z0-9\-]+/gi, '-') + '.' + fileType;
}

function checkDateRangeOverlap(filterStartDate, eventStartDate, filterEndDate, eventEndDate) {
	// include events already in progress
	const filterStart = filterStartDate ? new Date(filterStartDate).getTime() : -Infinity;
	const filterEnd = filterEndDate ? new Date(filterEndDate).getTime() : Infinity;
	const eventStart = new Date(eventStartDate).getTime();
	const eventEnd = new Date(eventEndDate || eventStartDate).getTime();
	return eventStart <= filterEnd && eventEnd >= filterStart;
}

function buildCountryRegionLinks(countryCode, countryName, regionName) {
	const dateQuery = getDateQueryParams();
	const regionCode = getRegionCode(regionName) || '';
	const countryUrl = 'https://nsrc.org/calendar/?country=' + countryCode + '&range=' + dateQuery.range;
	const regionUrl = 'https://nsrc.org/calendar/?region=' + regionCode;

	return (
		"<h5>" +
		"View <a href='" + countryUrl + "' target='_top'> table of " + dateQuery.label + " events in <b>" + countryName + "</b></a><br>" +
		"View <a href='" + regionUrl + "' target='_top'> table of " + dateQuery.label + " events in <b>" + regionName + "</b></a></h5>"
	);
}

function featureMatchesSearch(feature, searchValue) {
	const query = safeLower(searchValue);

	return [
		feature.properties.city,
		feature.properties.region,
		feature.properties.country,
		feature.properties.location_label,
		feature.properties.title
	].some(value => safeLower(value).includes(query));
}

function buildEventHoverPopupHtml(feature) {
	// city hover popup
	const data = feature.properties;
	const eventCountryCode = safeUpper(data.country);
	const flagHtml = eventCountryCode ? "<img width='30' src='https://nsrc.org/nsrc_images/flags/" + eventCountryCode + ".gif' onerror='this.onerror=null;'> " : "";

	return (
		"<div class='country-hover-popup'>" +
		"<div><b>" + data.title + "</b></div>" +
		"<div>" + flagHtml + data.location_label + "</div>" +
		"<div>" + data.date_label + "</div>" +
		"<div>Click for more info</div>" +
		"</div>"
	);
}


function moveChips(jsonData){
	// console.log('moveChips()')

	jsonData.sort((a, b) => {
		const cityA = safeLower(a.properties.city);
		const cityB = safeLower(b.properties.city);
		return cityA.localeCompare(cityB);
	});

	// console.log('data sorted', jsonData)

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

function filterData(data, searchValue = null){
	console.log("filterData()")
	// var count = 0;
	let newData = data.features.filter(function (feature) {
		// count += 1;
		var eventStartDate = feature.properties.date_begin;
		var eventEndDate = feature.properties.date_end;
		var remoteProperty = feature.properties.remote;
		var streamingProperty = feature.properties.streaming;
		var longitude = feature.geometry.coordinates[0];
		
		const searchCondition = searchValue ? featureMatchesSearch(feature, searchValue) : true;
		
		let regionCondition = regionSelectionList.length > 0 ? regionSelectionList.includes(feature.properties.region) : true;
		let languageCondition = languageSelectionList.length > 0 ? languageSelectionList.includes(feature.properties.language1) : true;
		let virtualCondition = virtualButton.checked == true ? remoteProperty==1 : true;
		let streamingCondition = streamingButton.checked == true ? streamingProperty ==1 : true;
		let inPersonCondition = inPersonButton.checked == true ? remoteProperty != 1: true;

		if(virtualButton.checked==true){
			console.log('virtual in condition!')
		}
		var endDate = '2100-12-31'
		if(calEndDate != null){
			endDate = calEndDate
		}
		if(englishBox.checked == false && spanishBox.checked == false && frenchBox.checked == false && chineseBox.checked == false && otherBox.checked == false){
			return 0
		}
		// if (count === 2600) {
		// 	console.log('Feature properties test:\n' +
		// 		feature.properties.date_begin + '\n' +
		// 		feature.properties.region + '\n' +
		// 		feature.properties.city
		// 	)
		// }
		return checkDateRangeOverlap(calStartDate, eventStartDate, endDate, eventEndDate) && longitude!=0 && searchCondition && regionCondition && languageCondition && virtualCondition && streamingCondition && inPersonCondition
	});
	console.log('returning filtered newData', newData)
	return newData
}
var searchTerm=[] // holds the current search as a string
function runLayerQuery(search = null) {
	console.log("runLayerQuery()", search)
	if (search != null) {
		search = cleanKeyword(search.toString());
	}
	if(cityButton.checked && document.getElementById('showCountryCB').checked == false && document.getElementById('showRegionCB').checked == false){
		console.log('at RLQ event hover')
		enableEventHover()
	} else{
		console.log('at RLW disable hover')
		disableEventHover()
	}
	
	if(streamingButton.checked == true){
		disableEventTypes()
	} else if (streamingButton.checked == false){
		enableEventTypes()
	}

	searchTerm = search ? [search] : []
	$('#keyword').val(search || ''); //replace string in search box

	document.getElementById("eventPane").style.display="none";//get rid of last hover
	document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	
	// build mapbox filter
	activityFilter=["all"] // entire filter constructor
	regionFilter=[]
	languageFilter=[]
	virtualFilter = []
	inPersonFilter =[]
	streamingFilter = []
	textFilter = []

	// add region to filter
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
	if(calStartDate != null || calEndDate != null){
		var dateOverlapFilter = ["all"];
		if(search){
			if (calEndDate != null) {
				dateOverlapFilter.push(["<=", ["get","date_begin"], calEndDate])
			}
			if (calStartDate != null) {
				dateOverlapFilter.push([">=", ["get","date_end"], calStartDate])
			}
		} else{
			if (calEndDate != null) {
				dateOverlapFilter.push(["<=", "date_begin", calEndDate])
			}
			if (calStartDate != null) {
				dateOverlapFilter.push([">=", "date_end", calStartDate])
			}
		}
		activityFilter.push(dateOverlapFilter)
	}
	// handler for virtual event type
	if (virtualButton.checked == true){
		// console.log('virtal events')
		virtualFilter = ["==", 'remote', 1]

		activityFilter.push(virtualFilter)
	}
	// handler for In person event type
	if(inPersonButton.checked == true){
		inPersonFilter = ["!=", 'remote', 1]
		activityFilter.push(inPersonFilter)
	}
	// handler for streaming checkbox
	if(streamingButton.checked == true){
		streamingFilter = ['==', 'streaming', 1]
		activityFilter.push(streamingFilter)
	}
	// handler for location search
	if(search != null){		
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
		    ['in', search.toLowerCase(), ['downcase', ['coalesce', ['get', 'city'], '']]],
		    ['in', search.toLowerCase(), ['downcase', ['coalesce', ['get', 'region'], '']]],
		    ['in', search.toLowerCase(), ['downcase', ['coalesce', ['get', 'country'], '']]],
		    ['in', search.toLowerCase(), ['downcase', ['coalesce', ['get', 'location_label'], '']]],
			['in', search.toLowerCase(), ['downcase', ['coalesce', ['get', 'title'], '']]]
		  ]

		// add activity end date to filter condition
		activityFilter.push(textFilter)
	}

	console.log('applying filter', activityFilter, map.getSource('nsrcInfo'))
    map.setFilter('nsrc-info', activityFilter)

	let filteredFeatures = filterData(eventDataJSON, search)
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
		if (agType !== 'country') {
			return;
		}
		setCircleLegend()
		showCountryLabels()
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
		showCountryPanePlaceholder();
		
		const countryEntries = Object.entries(countryCountList || {});
		if (countryEntries.length > 0) {
			const matchExpression = ['match', ['get', 'iso_3166_1']];
			const maxVal = Math.max(...Object.values(countryCountList));

			for (const [country, countryCount] of countryEntries) {
				const rgbColor = countToPaletteFill(countryCount, maxVal)
				matchExpression.push(country, rgbColor)
			}
			matchExpression.push(polygonCountFillColors.fallback)
			map.setPaintProperty('countries-join', 'fill-color', matchExpression)
		} else {
			map.setPaintProperty('countries-join', 'fill-color', polygonCountFillColors.fallback)
		}
		bindCountryHoverHandlers();
	},100)
} // end runCountryQuery()

function runRegionQuery(search = null) {
	console.log('runRegionQuery()')
	runLayerQuery(search)

	setTimeout(() => {
		if (agType !== 'region') {
			return;
		}
		setCircleLegend()
		showRegionLabels()
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
		
		const regionEntries = Object.entries(regionCountList || {});
		if (regionEntries.length > 0) {
			const matchExpression = ['match', ['get', 'Cal_Region']];
			const maxVal = Math.max(...Object.values(regionCountList));
			for (const [region, regionCount] of regionEntries) {
				if (region === 'Global') {
					matchExpression.push(region, 'rgba(0,0,0,0)')
				} else if(regionCount != 0){
					let rgbColor = countToPaletteFill(regionCount, maxVal)
					matchExpression.push(region, rgbColor)
				}
			}
			matchExpression.push(polygonCountFillColors.fallback)
			if(matchExpression.length < 4){
				map.setPaintProperty('Calendar Map Regions', 'fill-color', polygonCountFillColors.fallback)
			} else {
				map.setPaintProperty('Calendar Map Regions', 'fill-color', matchExpression)
			}
		} else {
			map.setPaintProperty('Calendar Map Regions', 'fill-color', polygonCountFillColors.fallback)
		}
	

		if(document.getElementById('showRegionCB').checked == true){
			bindRegionHoverHandlers();
		} else {
			unbindRegionHoverHandlers();
		}
		
	},100)

} // end runRegionQuery()

// enable or disable hover on event points
function pointHover(dataPoint) {
	// console.log('dataPoint', dataPoint.features[0])
	eventHoverPopup
		.setLngLat(dataPoint.lngLat)
		.setHTML(buildEventHoverPopupHtml(dataPoint.features[0]))
		.addTo(map);
	map.getCanvas().style.cursor = 'pointer';
}

function pointClick(dataPoint) {
	activityDetails(dataPoint.features[0]);
}

// map.getCanvas().style.cursor = 'grab'
function enableEventHover(){
	if (eventHoverBound) {
		return;
	}
	map.on('mouseenter', 'nsrc-info', pointHover)
	map.on('mousemove', 'nsrc-info', pointHover)
	map.on('click', 'nsrc-info', pointClick)
	map.on('mouseleave', 'nsrc-info', () => {
		eventHoverPopup.remove();
		map.getCanvas().style.cursor = 'default'
	})
	eventHoverBound = true;
}
function disableEventHover() {
	if (!eventHoverBound) {
		return;
	}
    map.off('mouseenter', 'nsrc-info', pointHover);
	map.off('mousemove', 'nsrc-info', pointHover);
	map.off('click', 'nsrc-info', pointClick);
	eventHoverPopup.remove();
	eventHoverBound = false;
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
var streamingButton = document.getElementById('streamingCB')

var cityButton = document.getElementById('cityButton')

function syncAggregationPicker() {
	// default set the aggregation picker to city
	if (cityButton) {
		cityButton.checked = agType === 'city';
	}
	if (document.getElementById('showCountryCB')) {
		document.getElementById('showCountryCB').checked = agType === 'country';
	}
	if (document.getElementById('showRegionCB')) {
		document.getElementById('showRegionCB').checked = agType === 'region';
	}
}

// functions below disable or enable the language checkboxes
function disableLanguage(){
	// document.getElementById("Button").disabled = true
	const languagePicker = document.querySelector('form#language_switch');
	if (languagePicker) {
		languagePicker.classList.add('language-disabled');
		languagePicker.classList.add('language-black-labels');
	}
	document.getElementById("English").disabled = true;
	document.getElementById("Spanish").disabled = true;
	document.getElementById("French").disabled = true;
	document.getElementById("Chinese").disabled = true;
	document.getElementById("Other").disabled = true;
}
function enableLanguage(){
	const languagePicker = document.querySelector('form#language_switch');
	if (languagePicker) {
		languagePicker.classList.remove('language-disabled');
		languagePicker.classList.remove('language-black-labels');
	}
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
	// console.log(keyword)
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
		// console.log('here at setKeyword')
		runLayerQuery(keyword); // run the activity layer query 
	} else if(agType == "country" ){
		// console.log('here at agType==country', keyword)
		runCountryQuery(keyword); // run the country query
	} else if(agType == "region"){
		runRegionQuery(keyword); // run the region query
	}
};

//    showCities(); // check if cities should be visible or not
// showRegionsF(); // check if regions should be visible or not
// showCountry(); // check if activities by county should be visible or not



// report zoom changes for debugging
map.on("zoomend", function(){
	zoomLev = map.getZoom();
	// console.log(zoomLev); // debugging
});


// initial aggregation value
var agType = "city"    
syncAggregationPicker();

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
		// console.log('start_timePicker')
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
		// console.log('at end TimePicker')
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
	const streamingOption = document.getElementById('streamingOption');
	if(eventType == "inPerson"){
		// if event is "in person" enable the streaming box
        $('input[id="streamingCB"]').prop('disabled', false);
		if (streamingOption) {
			streamingOption.style.display = "inline";
		}
    }
    else{
        $('input[id="streamingCB"]').prop('disabled', 'disabled');
		$('input[id="streamingCB"]').prop('checked', false);
		if (streamingOption) {
			streamingOption.style.display = "none";
		}
    }
	runCurrentAggregationQuery();
}

function updateAgValue(){
	const selectedAgType = $('input[name="aggregation_switch"]:checked').val();
	if (selectedAgType === agType) {
		return;
	}
	agType = selectedAgType;
	// console.log(agType) // debugging
    searchTerm = []
	$('#keyword').val(''); //replace string in search box
	if(agType == "city" ){
		map.setLayoutProperty('nsrc-info', 'visibility', 'visible') // ensure points are visible
		runLayerQuery(); // run the activity layer query 
		document.getElementById("hoverInstruction").innerHTML = ("Hover over events for details")
		document.getElementById("country_regionPane").style.display="none";//get rid of last hover
		document.getElementById("country_regionPane").innerHTML="";
		clearCountryHover();
		unbindRegionHoverHandlers();
		document.getElementById("aggregationlegend").style.display="none";//hide legend
		map.setLayoutProperty('Region Labels', 'visibility', 'visible')
		map.setFilter('Region Labels', ['!=', ['get', 'name'], 'Global']);
		clearCountryLabels();
		map.setLayoutProperty('countries-join', 'visibility', 'none')
		map.setPaintProperty('countries-join', 'fill-color', 'rgba(0,0,0,0)')
		map.setPaintProperty("Calendar Map Regions", 'fill-color', defaultRegionFill)
		// turn on all layers with Region Borders in name
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Region Borders')) {
				map.setLayoutProperty(layer.id, 'visibility', 'visible');
			}
		});
		document.getElementById('showRegions').checked = true
		showRegionsF()
		enableLanguage()
		clearRegionLabels()
		map.setFilter('Region Labels', ['!=', ['get', 'name'], 'Global']);

	} else if(agType == "country" ){
		// console.log('country query at updateAGvalue()')
		runCountryQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Click a country for link to table of events")
		document.getElementById("country_regionPane").style.display="block";//get rid of last hover
		showCountryPanePlaceholder();
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend
		map.setLayoutProperty('Region Labels', 'visibility', 'none')
		map.setFilter('Region Labels', ['!=', ['get', 'name'], 'Global']);
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Region Borders')) {
				map.setLayoutProperty(layer.id, 'visibility', 'none');
			}
		});
		map.setLayoutProperty('countries-join', 'visibility', 'visible')
		map.setPaintProperty("Calendar Map Regions", 'fill-color', defaultRegionFill)
		map.setLayoutProperty('nsrc-info', 'visibility', 'none') // hide points so they don't show on hover
		clearCountryLabels();
		clearCountryHover();
		unbindRegionHoverHandlers();
		map.setLayoutProperty('countries-hover-outline', 'visibility', 'visible')
		disableLanguage()
		clearRegionLabels()
		// disableEventHover()

	} else if(agType == "region" ){
		runRegionQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Hover and click on a region for link to table of events")
		document.getElementById("country_regionPane").style.display="block";
        // document.getElementById("country_regionPane").innerHTML="<h5>Click a region for more info</h5>";//get rid of last hover
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend
		// regionsLabelLayer.hide();
		map.setLayoutProperty('nsrc-info', 'visibility', 'none') // hide points so they don't show on hover
	    disableLanguage()
		map.setLayoutProperty('countries-join', 'visibility', 'none')		
		map.setPaintProperty('countries-join', 'fill-color', 'rgba(0,0,0,0)')
		clearCountryLabels();
		clearCountryHover();
		unbindRegionHoverHandlers();
		map.setLayoutProperty('countries-hover-outline', 'visibility', 'none')
		map.setLayoutProperty('Region Labels', 'visibility', 'visible')
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Region Borders')) {
				map.setLayoutProperty(layer.id, 'visibility', 'none');
			}
		});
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
	// console.log('updateDateFilter()')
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
		case 'Latin America/Caribbean islands': 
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
