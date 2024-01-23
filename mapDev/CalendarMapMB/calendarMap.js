var takeScreenShot = function(fileType) {
	// of dates are untouched they are null
	if (calStartDate == null || calEndDate == null) {
		calStartDate = 1990;
		calEndDate = 2019;
	}
	//region string
	var regions = '';
	for (i = 0; i < regionSelectionList.length; i++) {
		regions += regionSelectionList[i].replace(/ +(?= )/g, '').trim() + "<br>";
	}
	if (regions.length == 0) {
		regions = 'All regions'
	}
	// Legend for save/print map functionality
	var legend = L.control({
		position: 'bottomleft'
	});
	legend.onAdd = function(map) {
		var div = L.DomUtil.create('div', 'info legend');
		// loop through our density intervals and generate a label with a colored square for each interval
		div.innerHTML = "<center><h4>Upcoming Events</h4></center><br>" + calStartDate + " to " + calEndDate + "<br><h6><b>Region Filters:</b></h6>" + regions + "<h6><b>Language Filters:</b></h6>"
		for (a in getLanguageColor) {
			if (languageSelectionList.includes(a) || languageSelectionList.length == 0) {
				div.innerHTML += '<i style="color:' + getLanguageColor[a] + ';" class="fas fa-circle fa-sm"></i> ' + a + '<br>';
			}
		}
		return div;
	};
	legend.addTo(map);
	map.removeControl(zoomHome);
	html2canvas(document.getElementById("map"), {
		useCORS: true,
		onrendered: function(canvas) {
			var tempcanvas = document.createElement('canvas');
			var m = document.getElementById("map");
			tempcanvas.width = m.clientWidth;
			tempcanvas.height = m.clientHeight;
			var context = tempcanvas.getContext('2d');
			context.drawImage(canvas, 0, 0);
			var link = $('#download').get(0);
			link.href = tempcanvas.toDataURL('image/png'); //function blocks CORS
			if (fileType == 'png') {
				link.download = 'NSRCmap.png';
				link.click();
			} else {
				var pdf = new jsPDF({
					orientation: 'landscape',
					unit: 'px',
					format: [tempcanvas.width / 1.7, tempcanvas.height / 1.7]
				})
				pdf.addImage(link.href, 'PNG', 15, 8);
				pdf.save("NSRCmap.pdf");
			}
		}
	});
	map.removeControl(legend);
	zoomHome.addTo(map);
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
//var sqlActivities = 'SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, nsrc_activ,activity,date_begin,date_end,region,activity_type,country,city,type,language,date_begin_string,date_end_string,year FROM nsrc_activities_12_04_2018';
var sqlActivities1 = $('#sql_template1').html();
var sqlActivities2 = $('#sql_template2').html();
var sqlActivities = sqlActivities1 + sqlActivities2;
var activityDataset = new carto.source.SQL(sqlActivities);
var activitiesDatasetForWidget = new carto.source.SQL(sqlActivities);
//var activitiesHighlight = new carto.source.SQL(sqlActivities);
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
});
map.setMinZoom(1);
map.addControl(new mapboxgl.AttributionControl({
	customAttribution: '<a href="NSRC.org">NSRC</a> | <a href="infographics.uoregon.edu">UO InfoGraphics Lab</a> '            
}));

// initilizer for JSON data
var eventDataJSON;

// map initialization, set limits if NOT on mobile
if (!L.Browser.mobile) {
	map.setMaxBounds([
		[-225, -90],
		[225, 75]
	]);
	map.setMinZoom(1);
	map.setMaxZoom(8);
}


map.on('load', () => {
	// add geojson data for events
	map.addSource('nsrcInfo', {
		type: 'geojson',
		data: 'https://pages.uoregon.edu/infographics/dev/NSRC/data/workshops.geojson'
	})
	map.addLayer({
		'id': 'nsrc-info',
		'type': 'circle',
		'source': 'nsrcInfo',
		'paint': {
		  'circle-radius': 4,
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

	// load region data onto highcharts
	$.getJSON('https://pages.uoregon.edu/infographics/dev/NSRC/data/workshops.geojson', function(data){
		console.log(data)
		// storing data in this global variable
		eventDataJSON = data

		// counters for region graph
		var africaCount = 0, asiaCount = 0, naCount = 0, latinCount = 0, europeCount = 0, mideastCount = 0, globalCount = 0;

		// loop for counters
		for(var eventData in data.features){
			var regionValue = data.features[eventData].properties.region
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
		}

		// Create regions array and data for regions graph
		regionArray = [["Africa", africaCount], ["Asia/Australia/Pacific", asiaCount], ["North America", naCount], ["Latin America/Caribbean islands", latinCount], ["Europe", europeCount], ["Middle East", mideastCount], ["Global", globalCount]]
		regionArray.sort(function(a, b) {
		  return b[1] - a[1]
		})
		refreshRegionsWidget(regionArray)
	}) // End getJSON function

	// on hover of event circle, display the event's info in the eventPane
	map.on('mouseover', 'nsrc-info', (dataPoint) => {
		console.log('dataPoint on hover', dataPoint.features[0])
		activityDetails(dataPoint.features[0])
	})

})  // End map.on load

//change the details in the panel
function activityDetails(featureEvent) {
	document.getElementById("eventPane").style.display="block";
	document.getElementById("hoverInstruction").style.display="none";
	console.log('featureEvent in aD', featureEvent)
	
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
	onAdd: function(map) {
		var controlName = 'gin-control-zoom',
			container = L.DomUtil.create('div', controlName + ' leaflet-bar'),
			options = this.options;
		this._zoomInButton = this._createButton(options.zoomInText, options.zoomInTitle, controlName + '-in', container, this._zoomIn);
		this._zoomHomeButton = this._createButton(options.zoomHomeText, options.zoomHomeTitle, controlName + '-home', container, this._zoomHome);
		this._zoomOutButton = this._createButton(options.zoomOutText, options.zoomOutTitle, controlName + '-out', container, this._zoomOut);
		this._updateDisabled();
		map.on('zoomend zoomlevelschange', this._updateDisabled, this);
		return container;
	},
	onRemove: function(map) {
		map.off('zoomend zoomlevelschange', this._updateDisabled, this);
	},
	_zoomIn: function(e) {
		this._map.zoomIn(e.shiftKey ? 3 : 1);
	},
	_zoomOut: function(e) {
		this._map.zoomOut(e.shiftKey ? 3 : 1);
	},
	_zoomHome: function(e) {
		map.setView([lat, lng], zoom);
	},
	_createButton: function(html, title, className, container, fn) {
		var link = L.DomUtil.create('a', 'className', container);
		link.innerHTML = html;
		link.href = '#';
		link.title = title;
		L.DomEvent.on(link, 'mousedown dblclick', L.DomEvent.stopPropagation).on(link, 'click', L.DomEvent.stop).on(link, 'click', fn, this).on(link, 'click', this._refocusOnMap, this);
		return link;
	},
	_updateDisabled: function() {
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

// add the new control to the map
// var zoomHome = new L.Control.zoomHome();
// zoomHome.addTo(map);
// var client = new carto.Client({
// 	apiKey: apiKey,
// 	username: username
// });
// var client2 = new carto.Client({
// 	apiKey: apiKey2,
// 	username: username
// });
// var client3 = new carto.Client({
// 	apiKey: apiKey,
// 	username: 'infographics'
// });


// var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, region, url FROM regions_dissolved`
var sqlCalRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, region FROM  regions_calendar_dissolved`
//    var sqlCountries =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, sovereignt, name, name_lng, map_color, iso_a2, iso_a3, region, country, url FROM nsrcregions`  // PRETTY SURE THIS IS NEVER USED? DELTE?
var sqlCountryBound = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, sovereignt, name, name_lng, iso_a2, iso_a3, region, country, url, regionb FROM country_bound_1`
// var sqlCountryFill = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, sovereignt, name, name_lng, iso_a2, iso_a3, region, name, count_vals FROM CountriesWithWorkshopCount1_29_2021`
var sqlStateBound = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM ne_50m_admin_1_states`

var sqlCountryEventCount_SQL1 = 
`SELECT CB.cartodb_id, CB.the_geom, ST_Transform(CB.the_geom_webmercator, 54030) as the_geom_webmercator, name_lng, iso_a2, CB.url, CB.regionb` 
var sqlCountryEventCount_SQLFields = ``
var sqlCountryEventCount_SQL3 = `, COUNT(*) AS "count"
FROM country_bound_1 AS CB 
INNER JOIN workshops AS W 
ON LOWER(CB.iso_a2) = LOWER(W.country) `
var sqlCountryEventCount_DATE = "" 
var sqlCountryEventCount_WHERE = ""
var sqlCountryEventCount_SQL4 = ` GROUP BY CB.cartodb_id, name_lng, iso_a2`

sqlCountryEventCount = sqlCountryEventCount_SQL1 + sqlCountryEventCount_SQL3 + sqlCountryEventCount_SQL4
// console.log("country event count: " + sqlCountryEventCount) // debugging

var sqlRegionEventCount_SQL1 = 
`SELECT RB.cartodb_id, RB.the_geom, ST_Transform(RB.the_geom_webmercator, 54030) as the_geom_webmercator, W.region` 
var sqlRegionEventCount_SQLFields = ``
var sqlRegionEventCount_SQL3 = `, COUNT(*) AS "count"
FROM regions_calendar_dissolved AS RB
INNER JOIN workshops AS W
ON LOWER(RB.region) = LOWER(W.region)`
var sqlRegionEventCount_DATE = "" 
var sqlRegionEventCount_WHERE = ""
var sqlRegionEventCount_SQL4 = ` GROUP BY RB.cartodb_id, W.region`

sqlRegionEventCount = sqlRegionEventCount_SQL1 + sqlRegionEventCount_SQL3 + sqlRegionEventCount_SQL4
// console.log("region event count: " + sqlRegionEventCount) // debugging

//    var sqlCity =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, name, rank_max, scalerank, adm0cap, labelrank FROM ne_50m_populated_places_simple`
var sqlOcean = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM ne_50m_ocean`
// background ocean layer 
var oceansData = new carto.source.SQL(sqlOcean);
var oceanStyle = new carto.style.CartoCSS(`
       #layer {
            polygon-fill: #d8dde2;
            polygon-opacity:0.5;
        }
    `);
var oceanLayer = new carto.layer.Layer(oceansData, oceanStyle);
// end ocean layer
//  state layer 
var stateData = new carto.source.SQL(sqlStateBound);

//state - white lines  
var stateStyle = new carto.style.CartoCSS(`
       #layer {
            polygon-fill: transparent;
            [zoom>=4]{
                line-width: 1.5;
                line-color: white;
                line-opacity: 0.4;
            }
        }
    `);

//state - white lines  
var stateStyle = new carto.style.CartoCSS(`
       #layer {
            polygon-fill: transparent;
            [zoom>=4]{
                line-width: 1.5;
                line-color: white;
                line-opacity: 0.4;
            }
        }
    `);
// state - grey lines  
var stateBorderStyle = new carto.style.CartoCSS(`
       #layer {
            polygon-fill: transparent;
            [zoom>=4]{
                line-width: 1.5;
                line-color: grey;
                line-opacity: 0.4;
            }
        }
    `);
var stateLayer = new carto.layer.Layer(stateData, stateStyle);
var stateBorderLayer = new carto.layer.Layer(stateData, stateBorderStyle);
// end state layer
// country base layer
var countryBoundDataset = new carto.source.SQL(sqlCountryBound);
var countryStyle = new carto.style.CartoCSS(`
        #layer::polygon {
            polygon-fill: transparent;
            line-color: white;
            line-opacity: 0.7;
            [zoom>=4]{
                line-width: 3;
            }
        }
        #layer::labels[zoom>=4]{
            text-name: [name];
            text-face-name: "Lato Bold";
            text-fill: ramp([regionb], (` + regionLabelColors + `), ("Africa","Asia/Australia/Pacific","Europe","Global","Latin America/Caribbean islands", "Middle East", "North America","Antarctica"), "=");
            text-opacity: 1;
            text-allow-overlap: false;
            text-wrap-width: 30;
            text-wrap-before: true;
            text-placement: point;
            point-placement: interior;
            text-placement-type: simple;
            text-avoid-edges: true;
            text-label-position-tolerance: 10;
            text-size:10;
            text-placements: "NE,SE,NW,SW,S,N,E,W";
            text-line-spacing:-1;
            [zoom>=5]{
                      text-size:12;
                      text-line-spacing:-1;
                        
                    }
            [zoom>=6]{
                      text-line-spacing:-3;
                      text-size:13;
                    }

           [name="Canada"],[name="Mexico"],[name="United States of America"],[name="Russia"],[name="China"],[name="Australia"]{
                [zoom>=4]{
                         text-character-spacing: 4;
                         text-line-spacing:2;
                    }
                [zoom>=6]{
                      text-character-spacing: 8;
                      text-line-spacing:3;
                    }
            }
            [name="Brazil"]{
               text-placement-type: dummy;
               text-dy: -20;
            }
            [name="Nigeria"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: 1;
                    text-dy: 12;
                }
                [zoom>=5]{
                    text-dy: 35;
                }
            }
            [name="Sri Lanka"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: 1;
                    text-dy: 12;
                }
                [zoom>=5]{
                    text-dy: 35;
                }
            }
            [name="New Caledonia"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dy: -2;
                    text-dy: 14;
                }
                [zoom>=5]{
                    text-dy: 14;
                }
            }
            [name="Burkina Faso"]{
                text-placement-type: dummy;
                [zoom>=5]{
                    text-dx: -2;
                    text-dy: 1;
                }
            }
            [name="Zimbabwe"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dy: -3;
                }
            }
            [name="South Africa"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: -3;
                    text-dy: 2;
                }

            }
            [name="Uganda"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: -3;
                    text-dy: 2;
                }
                [zoom>=5]{
                    text-dy: 16;
                }
            }
            [name="Thailand"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: 9;
                }
                [zoom>=5]{
                    text-dx: 18;
                } 
            }
            [name="Philippines"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dy: 30;
                }
                [zoom>=5]{
                    text-dy: 55;
                }
            }
            [name="United Kingdom"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: 2;
                    text-dy: 2;
                }
                [zoom>=5]{
                    text-dy: 16;
                }
            }
            [name="Kenya"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: 3;
                }
            }
            [name="Myanmar"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dy: 5;
                }
            }
            [name="Norway"]{
                text-placement-type: dummy;
                [zoom>=4]{
                    text-dx: -5;
                    text-dy: 18;
                }
                [zoom>=5]{
                    text-dx: -20;
                    text-dy: 22;
                }
            }
        }
     `);
var countryBorder = new carto.style.CartoCSS(`
        #layer::polygon {
            line-width: 1;
            polygon-fill: transparent;
            polygon-gamma: 1;
            line-color: dimgrey;
            line-opacity: 0.2;
            [zoom>=4]{
                line-width: 2;

            }
        }
     `);
var countryBoundLayer = new carto.layer.Layer(countryBoundDataset, countryStyle, {
	featureClickColumns: ['iso_a2', 'country', 'url', 'regionb'],//,'region'
	featureOverColumns: ['iso_a2', 'country', 'url', 'regionb']//,'region'
});
var countryBorderLayer = new carto.layer.Layer(countryBoundDataset, countryBorder);
//    // can be used to color or report # of Events per countries. not currently being used.
//      var activityBycountry = new carto.dataview.Formula(activityDataset, 'country', {
//      operation: carto.operation.COUNT
//    });
//    //console.log(typeof activityBycountry);
// pop up for country values 

//  country count layer (from workshop counts)
var countryEventCount = new carto.source.SQL(sqlCountryEventCount);
//  region count layer (from selected regions counts)
var regionEventCount = new carto.source.SQL(sqlRegionEventCount);


// fill for filtered events by country
var countryEventFill = new carto.style.CartoCSS(`

	#layer {
	  polygon-fill: ramp([count], (#dbfca4,#bcde85,#98bf58,#77a133,#5d851c,#5c8c0f), jenks());
	}
	#layer::outline {
	  line-width: 1;
	  line-color: #FFFFFF;
	  line-opacity: 0.5;
	}


	#layer::labels {
	  text-name: [count];
	  text-face-name: 'DejaVu Sans Book';
	  text-size: 10;
	  text-fill: #000000;
	  text-label-position-tolerance: 0;
	  text-halo-radius: 0.8;
	  text-halo-fill: #EFE0ED;
	  text-allow-overlap: false;
	  text-placement: interior;
	   [zoom>=3]{
           text-size:12;           
       }
       [zoom>=4]{
           text-size:15;           
       }
       [zoom>=5]{
			text-size:17;
       }
	}
     `);

var regionEventFill = new carto.style.CartoCSS(`
    #layer::glow{ 
          line-join: round;
          line-cap: round;
        }

    #layer::glow{
         ::crop{
            line-opacity: 1;
            polygon-opacity:0.5;
            line-width: 5;
            image-filters: agg-stack-blur(5,5);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            polygon-fill: ramp([count], (#dbfca4,#bcde85,#98bf58,#77a133,#5d851c,#5c8c0f), jenks());
        }

	#layer::outline {
	  line-width: 1;
	  line-color: #FFFFFF;
	  line-opacity: 0.5;
	}


	#layer::labels {
	  text-name: [region]+'\\n'+[count];
	  text-wrap-character: '/';
	  text-face-name: 'DejaVu Sans Book';
	  text-fill: #000000;
      text-transform: uppercase;
	  text-wrap-width:1;
	  text-size: 14;
	  text-label-position-tolerance: 100;
	  text-halo-radius: 0.3;
	  text-halo-fill: #6F808D;
	  text-allow-overlap: true;
	  text-placement: point;
	  text-placement-type: dummy;

	   #layer[region="Europe"] {
		  text-placement-type: dummy;
		  [zoom >= 2]{
		  text-dy: -1;
		  text-dx: 0;
		  }
	    }

		#layer[region="Asia/Australia/Pacific"] {
			text-placement-type: dummy;
			[zoom >= 2]{
			text-dy: 5;
			text-dx: 100;
			}
  
			[zoom >= 3]{
			  text-dy: 25;
			  text-dx: 200;
			}
		   [zoom >= 4]{
			  text-dy: 55;
			  text-dx: 400;
			}
		   [zoom >= 5]{
			  text-dy: 105;
			  text-dx: 800;
			}
 
	    }
			

    }
     `);
	  //  text-comp-op: grain-merge;
	  //		 text-halo-fill: ramp([region], (` + regionHaloColors + `), ("Asia/Australia/Pacific", "Europe", "Africa","North America", "Global","Latin America/Caribbean islands" "Middle East",  ), "=");
		// text-fill: ramp([region], (` + regionsColors + `), ("Asia/Australia/Pacific", "Europe", "Africa","North America", "Global","Latin America/Caribbean islands" "Middle East",  ), "=");
		// text-halo-comp-op: grain-merge;

	  // 

var countryFillLayer = new carto.layer.Layer(countryEventCount, countryEventFill, {
	//featureClickColumns: ['name_lng','count',"iso_a2"] 
	featureClickColumns: ['iso_a2', 'name_lng', 'url', 'regionb', 'count'],
	featureOverColumns: ['iso_a2', 'name_lng', 'url', 'regionb', 'count'],
});


var regionFillLayer = new carto.layer.Layer(regionEventCount, regionEventFill, {
	//featureClickColumns: ['name_lng','count',"iso_a2"] 
	featureOverColumns: ['region','count'] 
});

countryFillLayer.on('featureOver', function(featureEvent) {
//		console.log(featureEvent)
		// close previous if entering directly from another country
		// if (currentHoverFeature != featureEvent.data.name_lng){
		// 	map.closePopup(popupCountry); 
		// 	currentHoverFeature = featureEvent.data.name_lng;
		// } 
		var eventCount = featureEvent.data.count;
//		console.log(eventCount)
			
        // get the current date range:
        var val = $('input[name="date_switch"]:checked').val();
		var date_query_par= "";
		var date_query_string= "";

			switch(val) {
				  case 'past':
				    date_query_par = "&range=past"
				    date_query_string= "past";
				    break;
				  case 'future':
				    date_query_par = "&range=upcoming"
				    date_query_string= "upcoming";
				    break;
				  case 'all':
				    date_query_par = "&range=all"
				    date_query_string= "all";
				    break;
				  case 'specified':
				    date_query_par = "&range=all"
				    date_query_string= "all";
				    break;
				  default:
				    // code block
				}

		content2 = "<h4><img width='30' src='https://nsrc.org/nsrc_images/flags/" + featureEvent.data.iso_a2.toUpperCase() 
				+ ".gif' onerror='this.onerror=null;'> "
				+ featureEvent.data.name_lng + "</h4><h5>"
				+ eventCount + " events in "+ featureEvent.data.name_lng +" matching current filter<br>"
				+ "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.name_lng + "</b></a><br>"
				+ "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a></h5>";

		document.getElementById("country_regionPane").innerHTML=content2;

	});

// end country fill

regionFillLayer.on('featureOver', function(featureEvent) {
    //NEED TO THROTTLE!
// 		// close previous if entering directly from another country
    
// 		console.log(featureEvent.data.count) // debugging
    
// 		// if (currentHoverFeature != featureEvent.data.count){
// 		// 	map.closePopup(popupCountry); 
// 		// 	currentHoverFeature = featureEvent.data.count;
// 		// } 
		var eventCount = featureEvent.data.count;
//		console.log(eventCount)
			
        // get the current date range:
        var val = $('input[name="date_switch"]:checked').val();
		var date_query_par= "";
		var date_query_string= "";

        switch(val) {
              case 'past':
                date_query_par = "&range=past"
                date_query_string= "past";
                break;
              case 'future':
                date_query_par = "&range=upcoming"
                date_query_string= "upcoming";
                break;
              case 'all':
                date_query_par = "&range=all"
                date_query_string= "all";
                break;
              case 'specified':
                date_query_par = "&range=all"
                date_query_string= "all";
                break;
              default:
                // code block
        }

		content2 = eventCount + " events in "+ featureEvent.data.region +" matching current filter<br>"
				+ "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.region) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.region + "</b></a></h5>";

		document.getElementById("country_regionPane").innerHTML=content2;
 	});

// regionFillLayer.on('featureOut', function(featureEvent) {
// 		map.closePopup(popupRegion);
// });



var popupCountry = L.popup(countryBoundLayer);
if (!L.Browser.mobile) { // show providers on desktop only
	
	//var popupRegion = L.popup(regionFillLayer);

	//open popup - note featureover is a carto.js function, not a leaflet function.
	// countryBoundLayer.on('featureClicked', function(featureEvent) {
	// 	console.log("interact")
	// 	// var eventCount = "100"// eventByCountryCount(featureEvent.data.country )
	// 	// console.log(eventCount)
	// 	console.log(featureEvent)
	// 	popupCountry.setLatLng(featureEvent.latLng);
	// 	if (!popupCountry.isOpen()) {

	// 		// get the current date range:
	// 		var val = $('input[name="date_switch"]:checked').val();
	// 		var date_query_par= "";
	// 		var date_query_string= "";

	// 		switch(val) {
	// 			  case 'past':
	// 			    date_query_par = "&range=past"
	// 			    date_query_string= "past";
	// 			    break;
	// 			  case 'future':
	// 			    date_query_par = "&range=upcoming"
	// 			    date_query_string= "upcoming";
	// 			    break;
	// 			  case 'all':
	// 			    date_query_par = "&range=all"
	// 			    date_query_string= "all";
	// 			    break;
	// 			  case 'specified':
	// 			    date_query_par = "&range=all"
	// 			    date_query_string= "all";
	// 			    break;
	// 			  default:
	// 			    // code block
	// 			}

	// 		popupCountry.setContent("<div style='text-align: center'>" + "<img width='30' src='https://nsrc.org/nsrc_images/flags/" + featureEvent.data.iso_a2.toUpperCase() 
	// 			+ ".gif'><br>"+ "</div>"
	// 			+ "View <a href='https://nsrc.org/calendar/?country="+featureEvent.data.iso_a2 +date_query_par+"' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.country + "</b></a><br>"
	// 			+ "View <a href='https://nsrc.org/calendar/?region=" + getRegionCode(featureEvent.data.regionb) + "' target='_top'> table of " + date_query_string + " events in <b>" + featureEvent.data.regionb + "</b></a><br>"
	// 			);
	// 		popupCountry.openOn(map);
	// 	}
	// });
}
// End country layer   
// Regions lablels
//background regions
var regionsDatasetForBoundaries = new carto.source.SQL(sqlCalRegions);
var regionsLabelStyle;
//    if (!L.Browser.mobile){ // desktop style    
regionsLabelStyle = new carto.style.CartoCSS(`
        #layer[region!="Central America and Caribbean"]{
            text-name: [region];
            text-face-name: "Lato Bold";
            text-transform: uppercase;
            text-character-spacing: 3;
            text-fill: ramp([region], (` + regionLabelColors + `), ("Africa", "Asia/Australia/Pacific", "Europe","Global", "Latin America/Caribbean islands", "Middle East", "North America"), "=");
            text-label-position-tolerance: 100;
            text-allow-overlap: true;
            text-wrap-width: 30;
            text-placement: point;
            text-placement-type: simple;
            text-dy: -10;
            text-line-spacing:3;
            text-size: 12;
           
          [zoom >= 4] {
            text-character-spacing: 6;
            text-size: 17;
            text-placements: "NE,SE,NW,SW,S,N,E,W";
          }
        [zoom >= 5] {
            text-character-spacing: 10;

          }
    }
        #layer[region="North America"]{
             text-placement-type: dummy;
             text-dy: 0;
             [zoom >= 2]{
                 text-dy: 15;
                 text-dx: -75;
              }
              [zoom >= 3]{
                 text-size: 14;
                 text-dy: 15;
                 text-dx: -125;
              }
             [zoom >= 4]{
                 text-size: 17;
                 text-dy: 15;
                 text-dx: -225;
              }
             [zoom >= 5]{
                 text-dy: 15;
                 text-dx: -425;
             }
        }
		#layer[region="Latin America/Caribbean islands"]{
			text-placement-type: dummy;
             text-dy: 0;
             [zoom >= 2]{
                 text-dy: 0;
                 text-dx: -55;
              }
			  [zoom >= 3]{
				text-size: 14;
				text-dy: 0;
				text-dx: -95;
			 }
			 [zoom >= 4]{
				text-size: 17;
				text-dy: 0;
				text-dx: -185;
			 }
			 [zoom >= 5]{
				text-size: 17;
				text-dy: 0;
				text-dx: -300;
			 }

		}
		#layer[region="Middle East"]{
            text-placement-type: dummy;
             text-dy: 0;
             [zoom >= 2]{
				 text-dy: 45;
                 text-dx: 10;
              }
              [zoom >= 3]{
				 text-size: 14;
				 text-dy: 60;
                 text-dx: 50;
              }
              [zoom >= 4]{
                 text-size: 17;
                 text-dy: 120;
                 text-dx: 100;
              }
             [zoom >= 5]{
                 text-size: 17;
                 text-dy: 230;
                 text-dx: 190;
              }
        }
        #layer[region="Africa"]{
			text-placement-type: dummy;
			text-dy: 0;
			[zoom >= 2]{
				text-dy: 15;
				text-dx: -35;
			}
			[zoom >= 3]{
				text-size: 14;
				text-dy: 45;
				text-dx: -65;
			}
			[zoom >= 4]{
				text-size: 17;
				text-dy: 105;
				text-dx: -125;
			}
			[zoom >= 5]{
				text-size: 17;
				text-dy: 225;
				text-dx: -200;
			}
        }
        #layer[region="Asia/Australia/Pacific"] {
             text-dy: 10;
		     text-placement-type: dummy;
             text-dy: 0;
             [zoom >= 2]{
                 text-dy: 15;
                 text-dx: 100;
              }
			  [zoom >= 3]{
				text-size: 14;
				text-dy: 35;
				text-dx: 230;
			 }
			 [zoom >= 4]{
				text-size: 17;
				text-dy: 75;
				text-dx: 450;
			 }
			 [zoom >= 5]{
				text-size: 17;
				text-dy: 140;
				text-dx: 850;
			 }

        }
        #layer[region="Europe"] {
          text-placement-type: dummy;
          [zoom >= 2]{
			text-dy: 25;
			text-dx: -170;
		  }
          [zoom >= 3] {
			text-size: 14;
			text-dy: 50;
            text-dx: -340;
          }
          [zoom >= 4]{
			text-size: 17;
			text-dy: 100;
			text-dx: -675;
		 }
		 [zoom >= 5]{
			text-size: 17;
			text-dy: 205;
			text-dx: -1350;
		 }
        }
`);

var regionsStyle = new carto.style.CartoCSS(`
        #layer::glow{ 
          line-join: round;
          line-cap: round;
        }

        #layer::glow[region="Africa"] {
         ::crop{
            line-opacity: 1;
            polygon-opacity:0.3;
            line-width: 10;
            image-filters: agg-stack-blur(10,10);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: ` + getRegionColor["Africa"] + `;
            polygon-fill: ` + getRegionColor["Africa"] + `;
        }
        #layer::glow[region="Middle East"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: ` + getRegionColor["Middle East"] + `;
            polygon-fill: ` + getRegionColor["Middle East"] + `;
        }
        #layer::glow[region="Latin America/Caribbean islands"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["Latin America/Caribbean islands"] + `;
            polygon-fill: ` + getRegionColor["Latin America/Caribbean islands"] + `;
        }
        #layer::glow[region="Asia/Australia/Pacific"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["Asia/Australia/Pacific"] + `;
            polygon-fill: ` + getRegionColor["Asia/Australia/Pacific"] + `;
        }
        #layer::glow[region="North America"] {
          ::crop{
            polygon-opacity:0.3;
            line-width:5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["North America"] + `;
            polygon-fill: ` + getRegionColor["North America"] + `;
        }
        #layer::glow[region="Europe"] {
        ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
              comp-op: dst-in;
          }
            line-color: ` + getRegionColor["Europe"] + `;
            polygon-fill: ` + getRegionColor["Europe"] + `;
        }
        #layer::glow[region="Antarctica"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in;
          }         
            line-color:   #FFF;
            polygon-fill: #FFF;
        }
      `);
var regionsLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsStyle);
var regionsLabelLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsLabelStyle);
// end region background layer  
regionsLabelLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'default');
	// console.log("region featureOver") // debugging
});
// regions chart dataview
var regionsDatasetForWidget = new carto.source.SQL(sqlActivities);
var regionsDataview = new carto.dataview.Category(regionsDatasetForWidget, 'region', {
	limit: 100
});


regionsDataview.on('dataChanged', function(newData) {
	//console.log("here 7");
	var regionsVar = newData.categories.map(function(category) {
		return [category.name, category.value];
	}).sort(function(a, b) {
		return b[1] - a[1]
	});
	refreshRegionsWidget(regionsVar);
	//console.log("here 6");
});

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
	if (document.getElementById('showRegions').checked == true) {
		//regionsLayer.show();
		countryBorderLayer.hide();
        regionsStyle.setContent(`
        #layer::glow{ 
          line-join: round;
          line-cap: round;
        }

        #layer::glow[region="Africa"] {
         ::crop{
            line-opacity: 1;
            polygon-opacity:0.3;
            line-width: 10;
            image-filters: agg-stack-blur(10,10);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: ` + getRegionColor["Africa"] + `;
            polygon-fill: ` + getRegionColor["Africa"] + `;
        }
        #layer::glow[region="Middle East"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: ` + getRegionColor["Middle East"] + `;
            polygon-fill: ` + getRegionColor["Middle East"] + `;
        }
        #layer::glow[region="Latin America/Caribbean islands"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["Latin America/Caribbean islands"] + `;
            polygon-fill: ` + getRegionColor["Latin America/Caribbean islands"] + `;
        }
        #layer::glow[region="Asia/Australia/Pacific"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["Asia/Australia/Pacific"] + `;
            polygon-fill: ` + getRegionColor["Asia/Australia/Pacific"] + `;
        }
        #layer::glow[region="North America"] {
          ::crop{
            polygon-opacity:0.3;
            line-width:5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["North America"] + `;
            polygon-fill: ` + getRegionColor["North America"] + `;
        }
        #layer::glow[region="Europe"] {
        ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
              comp-op: dst-in;
          }
            line-color: ` + getRegionColor["Europe"] + `;
            polygon-fill: ` + getRegionColor["Europe"] + `;
        }
        #layer::glow[region="Antarctica"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in;
          }         
            line-color:   #FFF;
            polygon-fill: #FFF;
        }

        
      `
        )

	} else {
		//regionsLayer.hide();
		countryBorderLayer.show();
        regionsStyle.setContent(`
        #layer::glow{ 
          line-join: round;
          line-cap: round;
        }

        #layer::glow{
         ::crop{
            line-opacity: 1;
            polygon-opacity:0.3;
            line-width: 5;
            image-filters: agg-stack-blur(10,10);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: #BBB;
            polygon-fill: #BBB;
        }
      `
         )
	}
}

function showCountry() {
	if (document.getElementById('showCountryCB').checked == true) {
		$('#showRegions').prop("checked",false).trigger("change");
		activityLayer.hide();
		countryFillLayer.show();
		regionFillLayer.hide();
	} else if (document.getElementById('showRegionCB').checked == true) {
		$('#showRegions').prop("checked",false).trigger("change");
		activityLayer.hide();
		countryFillLayer.hide();
		regionFillLayer.show();
	} else {
		$('#showRegions').prop("checked",true).trigger("change");
		activityLayer.show();
		countryFillLayer.hide();
		regionFillLayer.hide();
	}
}


var activityStyle;
if (L.Browser.mobile) { // circle sizes on mobile
	activityStyle = new carto.style.CartoCSS(`
        #layer {
          marker-width: 5;
          marker-fill: ramp([language1], (` + "English","Spanish","French","Chinese (Traditional)" + `), ("English","Spanish","French","Chinese (Traditional)" "=");
          marker-fill-opacity: 1;
          marker-allow-overlap: true;
          marker-line-width: 0.5;
          marker-line-color: #FFFFFF;
          marker-line-opacity: 0.5;
          [zoom > 2] {
            marker-width: 8;
          }
          [zoom > 3] {
            marker-width: 12;
          }
          [zoom > 5] {
            marker-width: 20;
          }
        }
      `);
} else { // circle sizes on desktop
	activityStyle = new carto.style.CartoCSS(`
        #layer {
          marker-width: 9;
          marker-fill: ramp([language1], (`+getLanguageColor["French"]+`,`+getLanguageColor["English"]+`, `+ getLanguageColor["Chinese (Traditional)"]+`,`+ getLanguageColor["Spanish"]+`, black), ("French", "English", "Chinese (Traditional)","Spanish"), "=");
          marker-fill-opacity: 1;
          marker-allow-overlap: true;
          marker-line-width: 0.5;
          marker-line-color: #FFFFFF;
          marker-line-opacity: 0.5;
          [zoom > 3] {
            marker-width: 15;
          }
          [zoom > 6] {
            marker-width: 20;
          }
        }
      `);
}
//    var activityHighlightStyle = new  carto.style.CartoCSS(`
//        #layer {
//          marker-width: 9;
//          marker-fill: ramp([language], (`+languagesColors+`), ("Workshop", "Assist with infrastructure", "Technical conference", "Presentation or Tutorial"), "=");
//          marker-fill: transparent;
//          marker-fill-opacity: 1;
//          marker-allow-overlap: true;
//          marker-line-width: 4;
//          marker-line-color: #ffff00;
//          [zoom > 3] {
//            marker-width: 15;
//          }
//          [zoom > 6] {
//            marker-width: 20;
//          }
//        }
//      `);
var activityLayer = new carto.layer.Layer(activityDataset, activityStyle, {
	/*featureClickColumns: ['title','language1','language2', 'language3', 'other_language', 'city', 'country','url','date_begin'], , 'date_end',*/
	featureOverColumns: ['title','language1','language2', 'language3', 'other_language', 'location_label', 'country','url','date_begin','date_end','comment', 'date_label', 'contact_name','contact_email','region','region_secondary'] /*'city','date_begin', 'date_end',*/
});
//    var highlightLayer = new carto.layer.Layer(activitiesHighlight, activityHighlightStyle);
//    var leafletHighlightLayer;
//    var highlightID =  '-99'
//    activitiesHighlight.setQuery(sqlActivities + ' AND n.cartodb_id =' + highlightID); // initially none should match
//    
var popup = L.popup({
	closeButon: false
});

//change the details in the panel
// function activityDetails(featureEvent) {
// 	document.getElementById("eventPane").style.display="block";
// 	document.getElementById("hoverInstruction").style.display="none";
	
// 	var data = featureEvent.data
// 	//popup.setLatLng(featureEvent.latLng);
// 	//console.log(featureEvent.data)
// 	var eventFlag = "https://nsrc.org/nsrc_images/flags/" + data.country.toUpperCase() + ".gif"
// 	$("#eventFlag").attr('src', eventFlag);
// 	$("#eventTitle").text(data.title);
// 	//$("#eventLang").attr('color', getLanguageColor[featureEvent.data.language1]);	
//     $("#eventLocationLabel").text(data.location_label)
// 	$("#eventComment").text(data.comment)
// 	var contactInfo = ''
// 	// if(data.contact_name){
// 	// 	contactInfo = data.contact_name
// 	// 	if(data.contact_email)  contactInfo += ", " + "<a href='mailto:"+data.contact_email+"'>"+data.contact_email+"</a>"  
			
// 	// } 
// 	$("#eventContact").text(data.contact_name)
// 	$("#eventEmail").attr('href','mailto:'+data.contact_email)

	
	
// 	$("#eventCountry").text(data.country.toUpperCase())
// 	// $("#eventLink").text(data.url)
// 	$("#eventLink").attr('href',data.url)

// 	if (data.region_secondary == "") {
// 			$("#eventRegion").text(data.region);
// 	} else {
// 		$("#eventRegion").text(data.region + ",  " + data.region_secondary);
// 	}


// 	if (data.language2 == "") {
// 			$("#eventLang").text(data.language1);
// 	} else if(data.language3=="") {
// 		$("#eventLang").text(data.language1 + ",  " + data.language2);
// 	} else {
// 		$("#eventLang").text(data.language1 + ",  " + data.language2+ ",  " + data.language3);
// 	} 
// 	if (data.other_language != ""){
// 		var langText = $("#eventLang").text()
// 		$("#eventLang").text(langText + ",  " + other_language); 	
// 	}
// 	// if (data.date_begin == data.date_end) {
// 	// 		$("#eventDates").text(data.date_begin.toString())
// 	// } else {
// 		$("#eventDates").text(data.date_label)
// 			//data.month.toString()+ " " .toString() + " to " + data.date_end.toString());
// 		//popup.openOn(map);
// 	// }
// }

var currentFeatureID = '';
activityLayer.on('featureOver', function(featureEvent) {
	thisFeatureID = featureEvent.data.cartodb_id;
	// use IF to throttle featureOver calls
	if (currentFeatureID != thisFeatureID){
		activityDetails(featureEvent);
		currentFeatureID = thisFeatureID;
		// console.log("event featureOver"); // debugging
	}

});
// close popup. Note, using this method, you can't roll over the popup because it closes
activityLayer.on('featureOut', function(featureEvent) {
	//$("#eventFlag").attr('src', "#");
	//$("#sidebar").css( "opacity", 1);
	// if (popup && map) {
	// 	map.closePopup(popup);
	// }
	//       highlightID =  '-99'
	//       activitiesHighlight.setQuery(sqlActivities + ' AND n.cartodb_id =' + highlightID); // set so none match
});
activityLayer.on('featureClicked', function(featureEvent) {
	activityDetails(featureEvent.data);
	// console.log("event featureClicked")// debugging
});
var activityTypesDataview = new carto.dataview.Category(activitiesDatasetForWidget, 'language1', {
	limit: 100
});
var numberOfActivities = new carto.dataview.Formula(activityDataset, 'cartodb_id', {
	operation: carto.operation.COUNT
});
// Activity listeners  // 

numberOfActivities.on('dataChanged', function(newData) {
	// console.log("new event data") // debugging
	refreshNumberOfActivitiesWidget(newData.result);
});
// End Activity listeners // 

// Country listener
var numberOfCountryActivities = new carto.dataview.Formula(countryEventCount, 'count', {
	operation: carto.operation.SUM
});

numberOfCountryActivities.on('dataChanged', function(newData) {
//	console.log("new country data") // debugging
	refreshNumberOfActivitiesWidget(newData.result);
});
//



// Region listener
var numberOfRegionActivities = new carto.dataview.Formula(regionEventCount, 'count', {
	operation: carto.operation.SUM
});

numberOfRegionActivities.on('dataChanged', function(newData) {
	// console.log("new region data") // debugging
	refreshNumberOfActivitiesWidget(newData.result);
});
//


// Widget functions   
var refreshNumberOfActivitiesWidget = function(numActivities) {
	//var widget = document.querySelector('#numActivityWidget');
	$("#activity-count-result").text(Math.floor(numActivities));
	//console.log("Number = " + numActivities);
};


function runCountryQuery(search = null) {
	document.getElementById("eventPane").style.display="none";//get rid of last hover
	document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	
	// set the new where clause for the country filter
	var sql = " "
    var sql0 = ""
    var sql5 = " "
	sqlCountryEventCount_WHERE =  " ";
	sqlCountryEventCount_SQLFields = " "

	if (eventType != "all"){
		sql = " WHERE "
		// console.log("eventtype "+ eventType) // for anything but all // debugging
		if (eventType == "remote") {
			sqlCountryEventCount_SQLFields += ", remote"    // add it to the query list
			sql = sql + " remote = 1";
		} else if (eventType == "location_tbd") {
			sqlCountryEventCount_SQLFields += ", location_tbd"    // add it to the query list
			sql = sql + " location_tbd = 1";
		} else if (eventType == "inPerson") {
			sqlCountryEventCount_SQLFields += ", remote"    // add it to the query list
			sql = sql + " remote = 0";
			if (document.getElementById('streamingCB').checked){
				sqlCountryEventCount_SQLFields += ", streaming "    // add it to the query list
				sql = sql + " AND streaming = 1";
			}
		}
	}

	if (regionSelectionList.length == 0 && (languageSelectionList.length == 0 || languageSelectionList.length == 5)) {
		// no region AND no or all langs are checked
	} else {
		if( sql.includes("WHERE")){
			sql += ' AND ';
		} else{
			sql += ' WHERE ';
		}
		if (regionSelectionList.length > 0 && (languageSelectionList.length == 0 || languageSelectionList.length == 5)) {
			//  region AND no or all langs are checked
			sqlCountryEventCount_SQLFields +=  ", W.region "  // add it to the query list
			sql = sql + buildRegionQuery();
		} else if (regionSelectionList.length == 0 && languageSelectionList.length > 0) {
			sqlCountryEventCount_SQLFields +=  ", language1 "  // add it to the query list
			sql = sql + "(" + buildLanguageQuery() + ") ";
            // wrap result in another SELECT to sum count
            sql0 = "SELECT cartodb_id, the_geom, the_geom_webmercator, name_lng,  result.iso_a2, result.url, sum(count) AS count FROM ("
            sql5 = " ) AS result GROUP BY result.name_lng, result.iso_a2, result.url, cartodb_id, the_geom, the_geom_webmercator";
		} else if (regionSelectionList.length > 0 && languageSelectionList.length > 0) {
			sqlCountryEventCount_SQLFields +=  ", W.region, language1 "  // add it to the query list
			sql = sql + buildRegionQuery() + " AND (" + buildLanguageQuery()+") ";
            // wrap result in another SELECT to sum count
            sql0 = "SELECT cartodb_id, the_geom, the_geom_webmercator, name_lng,  result.iso_a2, result.url, sum(count) AS count FROM ("
            sql5 = " ) AS result GROUP BY result.name_lng, result.iso_a2, result.url, cartodb_id, the_geom, the_geom_webmercator";
		}
	}

	sql = sql.replaceAll("region", "W.region") // because of the join, the ambiguous region field needs to be specified


	sqlCountryEventCount_WHERE = sql;
	// console.log("Where clause "+ sqlCountryEventCount_WHERE) // debugging

	// var sqlCountryEventCount_DATE = "AND date_begin < '2010-01-01' "

		// if there are start and end dates to date into account:
	if (calStartDate != null || calEndDate != null) {
		//if (regionSelectionList.length == 0 && languageSelectionList.length == 0) {
		// 	sql = sql + " WHERE " + buildTimeQuery(); // If there are only date filters add a WHERE
		// } else {
			sqlCountryEventCount_DATE = " AND " +  buildTimeQuery(); // if there region or type filters, add an AND
		// }
		// console.log(sql);
	}

        // add keyword search
    if (search != null) {
        
        //replace string in search box
		sqlCountryEventCount_WHERE = buildTextSearch(sqlCountryEventCount_WHERE, search)
		// console.log("where: " + sqlCountryEventCount_WHERE) // debugging
		//var queryStart = "WITH x AS ( SELECT ST_Transform(the_geom,54030) the_geom FROM nsrc_activities_12_04_2018 ";
//		var queryStart = "SELECT ST_Extent(the_geom) FROM  workshops";
//		var queryEnd = sqlCountryEventCount_WHERE.substring(sqlCountryEventCount_WHERE.indexOf("WHERE")); // cut everything up to where from the query
//		var queryExtent = ") SELECT ST_Extent(the_geom) FROM x"
//		var query = queryStart + queryEnd //+ queryExtent;
		var input = document.getElementById("keyword");
		input.addEventListener("keyup", function(event) {
			if (event.keyCode === 13) {
				event.preventDefault();
				document.getElementById("searchButton").onclick();
			}
		});
    }
	
	sqlCountryEventCount =
    sql0 +
	sqlCountryEventCount_SQL1 + 
	sqlCountryEventCount_SQLFields + 
	sqlCountryEventCount_SQL3 +
	sqlCountryEventCount_DATE + sqlCountryEventCount_WHERE 
	+ sqlCountryEventCount_SQL4+
	sqlCountryEventCount_SQLFields+
    sql5; 

    
	console.log(sqlCountryEventCount); // debugging
	countryEventCount.setQuery(sqlCountryEventCount);
}

function runRegionQuery(search = null) {
	document.getElementById("eventPane").style.display="none";//get rid of last hover
	document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	//$("#activity-count-result").text("x");

	// set the new where clause for the Region filter
	var sql = " "
    var sql0 = ""
    var sql5 = " "
	sqlRegionEventCount_WHERE =  " ";
	sqlRegionEventCount_SQLFields = " "

	if (eventType != "all"){
		sql = " WHERE "
//		console.log("eventtype "+ eventType) // for anything but all // debugging
		if (eventType == "remote") {
			sqlRegionEventCount_SQLFields += ", remote"    // add it to the query list
			sql = sql + " remote = 1";
		} else if (eventType == "location_tbd") {
			sqlRegionEventCount_SQLFields += ", location_tbd"    // add it to the query list
			sql = sql + " location_tbd = 1";
		} else if (eventType == "inPerson") {
			sqlRegionEventCount_SQLFields += ", remote"    // add it to the query list
			sql = sql + " remote = 0";
			if (document.getElementById('streamingCB').checked){
				sqlRegionEventCount_SQLFields += ", streaming "    // add it to the query list
				sql = sql + " AND streaming = 1";
			}
		}
	}

	if (regionSelectionList.length == 0 && (languageSelectionList.length == 0 || languageSelectionList.length == 5)) {
		// no region AND no or all langs are checked
	} else {
		if( sql.includes("WHERE")){
			sql += ' AND ';
		} else{
			sql += ' WHERE ';
		}
		if (regionSelectionList.length > 0 && (languageSelectionList.length == 0 || languageSelectionList.length == 5)) {
			//  region AND no or all langs are checked
			//sqlRegionEventCount_SQLFields +=  ", W.region "  // don't need region already in list
			sql = sql + buildRegionQuery();
		} else if (regionSelectionList.length == 0 && languageSelectionList.length > 0) {
            // no selected regions, some selected languages
			sqlRegionEventCount_SQLFields +=  ", language1"  // add it to the query list
            // wrap result in another SELECT to sum count
            sql0 = "SELECT cartodb_id, the_geom, the_geom_webmercator, region ,sum(count) AS count FROM ("
            sql5 = ") AS result GROUP BY result.region, cartodb_id, the_geom, the_geom_webmercator";
            
			sql = sql + "(" + buildLanguageQuery() + ") ";
		} else if (regionSelectionList.length > 0 && languageSelectionList.length > 0) {
            // selected regions and languages
			sqlRegionEventCount_SQLFields +=  ", language1 "  // add it to the query list // no region - already in list
            sql = sql + buildRegionQuery() + " AND (" + buildLanguageQuery()+") ";
            // wrap result in another SELECT to sum count
            sql0 = "SELECT cartodb_id, the_geom, the_geom_webmercator, region ,sum(count) AS count FROM ("
            sql5 = ") AS result GROUP BY result.region, cartodb_id, the_geom, the_geom_webmercator";
		}
	}

	sql = sql.replaceAll("region", "W.region") // because of the join, the ambiguous region field needs to be specified


	sqlRegionEventCount_WHERE = sql;
//	console.log("Where clause "+ sqlRegionEventCount_WHERE) // debugging

	// var sqlRegionEventCount_DATE = "AND date_begin < '2010-01-01' "

		// if there are start and end dates to date into account:
	if (calStartDate != null || calEndDate != null) {
        sqlRegionEventCount_DATE = " AND " +  buildTimeQuery(); // if there region or type 
		// console.log(sql);
	}

	
	sqlRegionEventCount = 
    sql0 +
	sqlRegionEventCount_SQL1 + 
	sqlRegionEventCount_SQLFields + 
	sqlRegionEventCount_SQL3 +
	sqlRegionEventCount_DATE + sqlRegionEventCount_WHERE 
	+ sqlRegionEventCount_SQL4+
	sqlRegionEventCount_SQLFields
    + sql5; 
	
	console.log(sqlRegionEventCount); // debugging
	regionEventCount.setQuery(sqlRegionEventCount);
}

function runLayerQuery(search = null) {
	$('#keyword').val(''); //replace string in search box
	document.getElementById("eventPane").style.display="none";//get rid of last hover
	document.getElementById("hoverInstruction").style.display="block";//get rid of last hover
	console.log("ran layer query")
	
	// Building Mapbox Filter
	activityFilter=["all"] // entire filter constructor
	timeFilter=[] // the top dates with button filters (past, upcoming, etc)
	regionFilter=[]
	startDateFilter=[]
	endDateFilter=[]
	eventTypeFilter=[]
	locationSpecFilter=[] // is this needed?
	languageFilter=[]

	// Add activity region to filter condition
	if (regionSelectionList.length > 0){
		regionFilter = ["in", 'region'].concat(regionSelectionList)
		activityFilter.push(regionFilter)
	}

	// add language to filter cond
	if(languageSelectionList.length > 0){
		// console.log("langselectList", languageSelectionList)
		languageFilter = ['in', 'language1'].concat(languageSelectionList)
		activityFilter.push(languageFilter)
	}

	console.log(activityFilter)
	map.setFilter('nsrc-info', activityFilter)

}; // end runLayerQuery()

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
showRegionsF(); // check if regions should be visible or not
showCountry(); // check if activities by county should be visible or not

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
	minDate: new Date('1980, 01, 01'),
	maxDate: moment().add(10,'years').toDate(),
	yearRange: [1980, 2100],
	showTime: true,
	format: 'MMMM Do, YYYY',
	autoClose: false,
	use24hour: false,
	onSelect: function() {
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
start_timepicker.setDate(moment().toDate()) // force it to today set as page loads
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
		
		// moment date formatting https://momentjs.com/docs/#/displaying/format/
		aEndDate = this.getMoment();
		// document.getElementById('selected').innerHTML = aDate.format('Do MMMM YYYY');
		calEndDate = aEndDate.format('YYYY-MM-DD');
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
		regionsLabelLayer.show();

		country_regionPane
	} else if(agType == "country" ){
		runCountryQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Hover over a country for link to table of events")
		document.getElementById("country_regionPane").style.display="block";//get rid of last hover
        document.getElementById("country_regionPane").innerHTML="";//get rid of last hover
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend

	} else if(agType == "region" ){
		//runRegionQuery(); // run the country query
		document.getElementById('showRegions').checked = false
		document.getElementById("hoverInstruction").innerHTML = ("Hover over a region for link to table of events")
		document.getElementById("country_regionPane").style.display="block";
        document.getElementById("country_regionPane").innerHTML="";//get rid of last hover
		document.getElementById("eventPane").style.display="none";//get rid of last hover
		document.getElementById("aggregationlegend").style.display="block";//show legend
		regionsLabelLayer.hide();
	}
	showCountry();
	
	 	// if event is "in person" enable the streaming box
 //        $('input[id="streamingCB"]').prop('disabled', false);
 //    }
 //    else{
 //        $('input[id="streamingCB"]').prop('disabled', 'disabled');
 //   }
    //runLayerQuery();

}



function updateDateFilter(){

	//check with type of date range is selected
	val = $('input[name="date_switch"]:checked').val();

	switch(val) {
		  case 'past':
		    start_timepicker.setDate('1815-01-01') // dates will be capped by calpicker's "datemin"
		    end_timepicker.setDate(moment().toDate())
		    break;
		  case 'future':
		    start_timepicker.setDate(moment().toDate())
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