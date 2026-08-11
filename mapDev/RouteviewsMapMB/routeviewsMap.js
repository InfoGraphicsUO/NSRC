// IF MAKING CHANGES, PLEASE MAKE SURE YOU ARE VIEWING THEM USING server.py INSTEAD OF VIEW WITH LIVE SERVER
// for more info, check the top of server.py
// DATA HOSTED HERE: https://assets.routeviews.org/mapdata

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
const getActivityColor = {
	"exchange": '#194B91',
	"multihop": '#3A9F1D',
}; //#3e393b grey


const getTypeColor = {
	"exchange": '#194B91',
	"multihop": '#3A9F1D',
	// "muiltihop", '#F1A400',
};

//activity colors array. used by both the chart and the map.
var activityColors = [getActivityColor["Workshop"], getActivityColor["Assist with infrastructure"], getActivityColor["Presentation or Tutorial"], getActivityColor["Technical conference"]];

var typeColors = [getTypeColor["exchange"], getTypeColor["multihop"], '#000000'];
//region/country colors used for map labels (darker shades) 
var countryLabelColors = ['#C3ACBA', '#f8c398', '#edce83', '#a09c57', '#8AC9C1', 'transparent'];

var regionLabelColors = ['#C3ACBA','#bbb794','#8AC9C1','#EFD492','#F9CCA8'];

const getRegionColor = {
	"AFRINIC": '#C3ACBA',
	"APNIC": '#bbb794',
	"ARIN": '#8AC9C1',
	"LACNIC": '#EFD492',
	"RIPE NCC": '#F9CCA8'
};

// Regions colors for HighChart Order from highest to lowest values. TO DO: load these on the fly
var regionsColors = [getRegionColor["ARIN"], getRegionColor["APNIC"], getRegionColor["LACNIC"],  getRegionColor["RIPE NCC"], getRegionColor["AFRINIC"]];

// Highcharts code
var typeSelectionList = [];
var regionSelectionList = [];
//var sqlActivities = 'SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, name,installed,type,ipv4,ipv6,bmp,rpki,ix_speed FROM collectors_1';

//** BOUNDS **// 
// bounds example: https://bl.ocks.org/ivanmalagon/4c6607df493cca652624e094568593ec  from https://gis.stackexchange.com/questions/274352/fitting-bounds-with-carto-js
var apiKey = '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9'; //MASTER FOR DEV 'Kh6_wqgbj-uRyasn1tqvUQ'; // RouteviewsKey
var username = 'infographics';
var previousPoint = null;
var activityTypesChart = new Highcharts.chart({
	chart: {
		reflow: true,
		renderTo: 'activityTypesChart',
		type: 'bar',
		height: 85,
//		width: 270,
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
		}
	},
	yAxis: {
		//max: 600,
		min: 0,
		title: {
			text: 'Number of exchanges'

		},
		 labels: {
            enabled: false
        }
	},
	tooltip: {
		enabled: true,
		headerFormat: 'Click to filter map to <small>{point.key}</small>',
        pointFormat: '',
        followPointer: true
	},
	plotOptions: {
		bar: {
			colorByPoint: true, // allows bars to be unique colors
			allowPointSelect: true,
			pointPadding: 0,
            borderWidth: 0,
            groupPadding: 0,
            pointWidth: 12
			//groupPadding: 0 //widest bard touch
		},
		series: {
			point: {
				events: {
					click: function(e) {
						$('#keyword').val(''); //replace string in search box
						if (e.shiftKey || e.ctrlKey) { //Shift-Click       
							// check if it was already selected.
							var index = typeSelectionList.indexOf(this.name);
							if (index !== -1) {
								// if it was already selected, remove it from the selection
								typeSelectionList.splice(index, 1);
							} else { // otherwise add to list
								typeSelectionList.push(this.name);
							}
						} else { //  regular click
							//check if any are already selected
							if (typeSelectionList.length > 1) {
								//if more than one was selected, high charts treats this click as a clear/reset
								typeSelectionList = [];
								//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
								//                      if(navigator.userAgent.indexOf("Firefox") == -1 ) {
								var series = this.series;
								for (var i = 0; i < series.data.length; i++) {
									var point = series.data[i];
									point.update({
										color: getTypeColor[point.name]
									}); // else get color                        
								}
								//                    }
							} else {
								// one or none were selected, add the new one to the list
								var index = typeSelectionList.indexOf(this.name);
								if (index !== -1) {
									// if it was already selected, remove it from the selection
									typeSelectionList = [];
									//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
									//                        if(navigator.userAgent.indexOf("Firefox") == -1 ) {
									var series = this.series;
									for (var i = 0; i < series.data.length; i++) {
										var point = series.data[i];
										point.update({
											color: getTypeColor[point.name]
										}); // else get color                        
									}
									//                      } 
								} else {
									// if it wasn't, it is the new selection
									typeSelectionList = [this.name];
								}
							}
						}
						//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
						//              if(navigator.userAgent.indexOf("Firefox") == -1 ) {
						if (typeSelectionList.length > 0) {
							//GREY OUT COLORS OF NON SELECTED BARS
							var series = this.series;
							for (var i = 0; i < series.data.length; i++) {
								var point = series.data[i];
								if (!typeSelectionList.includes(point.name)) { // if not selected
									point.update({
										color: '#CCCCCC'
									}); // make grey
								} else {
									point.update({
										color: getTypeColor[point.name]
									}); // else get color
									//                  console.log("clicked on" + point.name)
								}
							}
						}
						//          }
						//console.log(typeSelectionList); // print the full list
						runLayerQuery();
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
		name: 's1',
		data: null,
		cursor: 'pointer',
		allowPointSelect: false,
		colors: typeColors, //colors for bar chart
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
	},
    responsive: {
        rules: [{
            condition: {
                maxWidth: 200
            }
        }]
    }
});

// end high charts

// home extent  
var lat = 0;
var lng = 0; // -40 for activity map
var zoom = 2;
if (L.Browser.mobile) {
	var lng = 0;
	zoom = 0;
}

mapboxgl.accessToken = "pk.eyJ1IjoiaW5mb2dyYXBoaWNzIiwiYSI6ImNqaTR0eHhnODBjeTUzdmx0N3U2dWU5NW8ifQ.fVbTCmIrqILIzv5QGtVJ2Q"
var styleLink = 'mapbox://styles/infographics/cm84wbpp1004901rgd5z44uje'

const routeviewsMapdataHost = 'assets' // previously archive or archive2
var isLocalHost = ['localhost', '127.0.0.1', '::1'].indexOf(window.location.hostname) !== -1;
var datapathGeofiles = isLocalHost ? '/geojson' : `https://${routeviewsMapdataHost}.routeviews.org/mapdata`  // used previously for collectors.
var datapathLocal = 'data'
var collectorsData;
var exchangesData;
var mergedExchangesData;  // exchanges data with collector properties merged in

function setMergedExchangesData() {
	if (collectorsData && exchangesData) {
		mergedExchangesData = mergeData(exchangesData, collectorsData);
		if (map.loaded() && map.getSource('routeviewsInfo')) {
			map.getSource('routeviewsInfo').setData(mergedExchangesData);
			$("#activity-count-total").text(Math.floor(mergedExchangesData.features.length));
			runLayerQuery();
		}
	}
}

function loadGeoJsonWithFallback(remoteUrl, localUrl, label, onSuccess) {
	$.ajax({
		url: remoteUrl,
		type: "GET",
		dataType: "json",
		success: function (data) {
			console.log('REMOTE: ' + label + ' loaded from remote =', remoteUrl);
			onSuccess(data);
		},
		error: function (xhr, status, error) {
			console.warn(label + ' remote load failed from ' + remoteUrl + '; falling back to ' + localUrl, status || error);
			$.ajax({
				url: localUrl,
				type: "GET",
				dataType: "json",
				success: function (data) {
					console.log("WARNING: Currently using fallback")
					console.log('FALLBACK: ' + label + ' loaded from local fallback =', localUrl);
					onSuccess(data);
				},
				error: function (localError) {
					console.error(label + ' failed to load from both remote and local sources', localError);
				}
			});
		},
		cache: false
	});
}

// !! loading in data !!
loadGeoJsonWithFallback(
	datapathGeofiles + '/collectors.geojson',
	datapathLocal + '/collectors.geojson',
	'collectors data',
	function (data) {
		collectorsData = data;
		console.log('collectors data =', collectorsData);
		setMergedExchangesData();
	}
);

loadGeoJsonWithFallback(
	datapathGeofiles + '/exchanges.geojson',
	datapathLocal + '/exchanges.geojson',
	'exchanges data',
	function (data) {
		exchangesData = data;
		console.log('exchanges data =', exchangesData);
		setMergedExchangesData();
	}
);

function mergeData(exchangesData, collectorsData) {
	const collectorMap = {};
	collectorsData.features.forEach(collector => {
		collectorMap[collector.properties.name] = collector;
	});

	exchangesData.features.forEach(exchange => {
		const collectorName = exchange.properties.collector;
		const collectorNames = collectorName ? collectorName.split(',').map(name => name.trim()).filter(Boolean) : [];
		const firstCollectorName = collectorNames.length ? collectorNames[0] : '';
		if (firstCollectorName && collectorMap[firstCollectorName]) {
			const collector = collectorMap[firstCollectorName];
			Object.assign(exchange.properties, {
				collector_name: collector.properties.name,
				collector_count: collectorNames.length,
				collector_label: collector.properties.label,
				collector_country: exchange.properties.country || collector.properties.country,
				collector_rir_region: collector.properties.rir_region,
				collector_ipv4: collector.properties.ipv4,
				collector_ipv6: collector.properties.ipv6,
				collector_installed: collector.properties.installed,
				collector_removed: collector.properties.removed,
				exchanges: collector.properties.exchanges,
				id: exchange.properties.name,
			});
		} else {
			console.warn(`Collector not found for exchange: "${exchange.properties.name}", expected: "${collectorName}"`);
			exchange.properties.collector_count = collectorNames.length;
			exchange.properties.id = exchange.properties.name;
		}
	});
	return exchangesData;
}

// Custom Legend Control for Mapbox GL JS
class LegendControl {
	onAdd(map) {
		this._map = map;
		this._container = document.createElement('div');
		this._container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group legend';
		var legendHTML = '<h6 style="margin: 0;"><b>Exchange type:</b></h6>';
		for (var a in getTypeColor) {
			legendHTML += '<div><i style="color:' + getTypeColor[a] + ';" class="fas fa-circle fa-sm"></i> ' + a + '</div>';
		}
		this._container.innerHTML = legendHTML;
		return this._container;
	}

	onRemove() {
		this._container.parentNode.removeChild(this._container);
		this._map = undefined;
	}
}

// map components
var zoom = 0.6971;

var map = new mapboxgl.Map({
	container: 'map',
	style: styleLink,
	attributionControl: false,
	preserveDrawingBuffer: true,
	zoom: zoom,
	minZoom: .6,
	maxZoom: 5.3,
})

map.on('load', () => {
	console.log('here at load')
	map.addControl(new mapboxgl.AttributionControl({
        customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> | <a href="https://www.peeringdb.com/" target="_blank">PeeringDB</a>'            
    }));
	map.addControl(new mapboxgl.NavigationControl({
		showCompass: false
	}), 'top-right')
	map.addControl(new LegendControl(), 'bottom-left')

	// put logo on top of attribution (default it gets placed below which looks weird)
	var mapContainer = map.getContainer();
	var logo = mapContainer.querySelector('.mapboxgl-ctrl-logo');
	var bottomRight = mapContainer.querySelector('.mapboxgl-ctrl-bottom-right');
	var attribution = bottomRight && bottomRight.querySelector('.mapboxgl-ctrl-attrib');
	if (logo && bottomRight && attribution) {
		bottomRight.style.right = '0px';
		bottomRight.style.bottom = '0px';
		bottomRight.style.display = 'flex';
		bottomRight.style.flexDirection = 'column';
		bottomRight.style.alignItems = 'flex-end';
		logo.style.marginRight = '5px';
		logo.style.marginBottom = '3px';
		bottomRight.insertBefore(logo, attribution);
	}

	// !add labels here! data is stored in data folder under routeviewsRegionLabels.geojson Could upload the geojson to mapbox as a tileset to get in there with MB Studio, but added here to avoid another tileset upload getting close to monthly upload limit (I've been going crazy with the uploads - March 2025) 
	map.addSource('regionLabels', {
		type: 'geojson',
		data: regionLabels
	})
	map.addLayer({
		'id': 'mapLabels',
		'type': 'symbol',
		'source': 'regionLabels',
		'layout': {
			'text-field': ['get', 'region'],
			'text-size': 18,
			'text-allow-overlap': true
		},
		'paint': {
			'text-color': [
				'match',
				['get', 'region'],
				"ARIN", "hsl(172, 37%, 50%)",
				"LACNIC", "hsl(43, 74%, 50%)",
				"RIPE NCC", "hsl(27, 87%, 60%)",
				"AFRINIC", "hsl(323, 16%, 60%)",
				"APNIC", "hsl(54, 22%, 50%)",
				"#ffffff"
			],
			'text-opacity': [
				"step", 
				["zoom"], 
				1, 
				2.5, 
				0
			],
			'text-halo-color': '#ffffff',
			'text-halo-width': .5,
			'text-halo-blur': 2
		}
	})
	
	var mergedData = mergedExchangesData || {features: []};
	// adding routeviews data
	map.addSource('routeviewsInfo', {
		type: 'geojson',
		data: mergedData
	})
	map.addLayer({
		'id': 'routeviews-info',
		'type': 'circle',
		'source': 'routeviewsInfo',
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
				['get', 'type'],
				"exchange", '#194B91',
				"multihop", '#3A9F1D',
				// "muiltihop", '#F1A400',
				'#000000'
			]
		}
	})
	map.addLayer({
		'id': 'exchangeLabels',
		'type': 'symbol',
		'source': 'routeviewsInfo',
		'layout': {
			'text-field': [
				'step',
				['zoom'],
				['get', 'name_short'], // before zoom 3, use short name
				3, ['get', 'name'], // at zoom 3, change to longer name
			],
			'text-size': [
				'interpolate', 
				['linear'], 
				['zoom'],
				1, 10, 
				3, 16,
				6, 20,
			],
			'text-variable-anchor': ['bottom-right', 'bottom-left'],
			'text-justify': 'auto',
			'text-radial-offset': [
				'interpolate', 
				['linear'], 
				['zoom'],
				1, .5, 
				6, .75
			],
			'text-max-width': 7,
		},
		'paint': {
			'text-color': [
				'match',
				['get', 'type'],
				"exchange", '#194B91',
				"multihop", '#3A9F1D',
				// "muiltihop", '#F1A400',
				'#000000'
			],
			'text-halo-color': '#ffffff',
			'text-halo-width': 1,
		}
	})

	if (mergedExchangesData) {
		$("#activity-count-total").text(Math.floor(mergedExchangesData.features.length));
	} else {
		$("#activity-count-total").text(0);
	}

	// make sure region labels are shown and not blocked by exchange labels
	// map.moveLayer('exchangeLabels', 'mapLabels')

	console.log('runLayerQ() on load')
	if (mergedExchangesData) {
		runLayerQuery();
	}
})

var customOptions = {
	autoClose: false,
	className: 'welcomePopup',
	pane: 'welcome'
}

function openInfo() {
	const helpPanel = document.getElementById('helpPanel');
	helpPanel.style.display = 'block';
	requestAnimationFrame(() => {
		helpPanel.classList.remove('helpPanelHidden');
	});
}
function closeInfo(){
	// CLOSE IT UP !
	const helpPanel = document.getElementById('helpPanel');
	helpPanel.classList.add('helpPanelHidden');
	window.setTimeout(() => {
		if (helpPanel.classList.contains('helpPanelHidden')) {
			helpPanel.style.display = 'none';
		}
	}, 120);
}

document.addEventListener('click', (event) => {
	// listener to close help panel on click outside of the panel
	const helpPanel = document.getElementById('helpPanel');
	if (!helpPanel || helpPanel.style.display === 'none') {
		return;
	}

	if (event.target.closest('#helpPanel') || event.target.closest('#infoWidget')) {
		return;
	}

	closeInfo();
});

var regionsChart = new Highcharts.chart({
	chart: {
		// reflow: false,
		renderTo: 'regionsChart',
		type: 'bar',
		height: 150,
//        width: 300, // now responsive
		spacingBottom: 0,
		fontFamily: 'Lato',
		spacingLeft: 0,
		backgroundColor: 'rgba(255, 255, 255, 0)',
	},
	title: {
		text: null
	},
	xAxis: {
		type: 'category',
		title: {
			text: null
		}
	},
	yAxis: {
		min: 0,
		title: {
			text: 'Number of exchanges'
		},
		labels: {
            enabled: false
        }
	},
	tooltip: {
		enabled: true,
		headerFormat: 'Click to filter map to <small>{point.key}</small>',
        pointFormat: '',
        followPointer: true
	},
	plotOptions: {
		bar: {
			colorByPoint: true, // allows bars to be unique colors
			allowPointSelect: true,
            borderWidth: 0,
            groupPadding: 0,
            pointWidth: 12,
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
							var index = regionSelectionList.indexOf(this.name.trim());
							if (index !== -1) {
								// if it was already selected, remove it from the selection
								regionSelectionList.splice(index, 1);
							} else { // otherwise add to list
								regionSelectionList.push(this.name.trim());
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
										color: getRegionColor[point.name.trim()] // trim clears whitespace
									}); // other get color
								}
								//              }
							} else {
								// one or none are selected
								var index = regionSelectionList.indexOf(this.name.trim());
								if (index !== -1) {
									// if it was already selected, remove it from the selection
									regionSelectionList.splice(index, 1);
									//DISABLE HIGHCHARTS COLOR CHANGE ON FIREFOX
									//                  if(navigator.userAgent.indexOf("Firefox") == -1 ) {
									var series = this.series;
									for (var i = 0; i < series.data.length; i++) {
										var point = series.data[i];
										point.update({
											color: getRegionColor[point.name.trim()]
										}); // other get color
									}
									//                }
								} else {
									// if it wasn't, it is the new selection
									regionSelectionList = [this.name.trim()];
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
								if (!regionSelectionList.includes(point.name.trim())) { // if not selected
									point.update({
										color: '#CCCCCC'
									}); // make grey
								} else {
									point.update({
										color: getRegionColor[point.name.trim()]
									}); // other get color
								}
							}
						}
						//        }
						console.log(typeSelectionList);
						runLayerQuery();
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
		name: 's2',
		data: null,
		cursor: 'pointer',
		allowPointSelect: false,
		colors: regionsColors //colors for bar chart
	}],
	exporting: {
		enabled: false
	},
    responsive: {
        rules: [{
            condition: {
                maxWidth: 250
            }
        }]
    }
});

// example of refreshRegionsWidget call
// refreshRegionsWidget([
//     [
//         "ARIN",
//         19
//     ],
//     [
//         "APNIC",
//         9
//     ],
//     [
//         "LACNIC",
//         8
//     ],
//     [
//         "RIPE NCC",
//         8
//     ],
//     [
//         "AFRINIC",
//         4
//     ]
// ])

function refreshRegionsWidget(regionsVar) {
	regionsChart.series[0].setData(regionsVar, true);
	 // console.log("here 3");
	 var chartData = regionsChart.series[0].data
	 chartData.forEach(region => {
	   // console.log(region)
	   region.update({
		 color: getRegionColor[region.name]
	   }); // other get color
	 })
};

function refreshActivityTypesWidget(activityTypes) {
	//console.log(activityTypes);
	activityTypesChart.series[0].setData(activityTypes, true);
	var chartData = activityTypesChart.series[0].data
	chartData.forEach(type => {
	  // console.log(region)
	  type.update({
		color: getActivityColor[type.name]
	  }); // other get color
	})
};

function resetLayerQueryR(skipRun = false, skipClearKeyword = false) {
	if (!skipClearKeyword) {
		$('#keyword').val(''); //replace string in search box
	}
	console.log("RESETTING R");
	regionSelectionList = []; //clear selected list 
	if (!skipRun) {
		runLayerQuery(); // rerun the query with this list cleared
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

function resetLayerQueryT(skipRun = false) {
	console.log("RESETTING T");
//	$('#keyword').val(''); //replace string in search box
	calStartDate = null;
	calEndDate = null;
	suppressDatePickerQuery = true;
	try {
		start_timepicker.setDate('1997, 01, 01');
		end_timepicker.setDate(moment().toDate());
	} finally {
		suppressDatePickerQuery = false;
	}

	if (!skipRun) {
		runLayerQuery(); // run the layer query (no time involved)
	}
};

function resetLayerQueryA(skipRun = false, skipClearKeyword = false) {
	if (!skipClearKeyword) {
		$('#keyword').val(''); //replace string in search box
	}
	console.log("RESETTING A");
	typeSelectionList = []; //clear selected list 
    // reset filters
	if (document.getElementById("IP_switch")) {
		IPval = '-1';
		document.getElementById("IP_switch").elements["IP_switch"][0].checked = true;
	}
	if (document.getElementById("Multihop_switch")) {
		MultihopVal = '-1';
		document.getElementById("Multihop_switch").elements["Multihop_switch"][0].checked = true;
	}
	if (document.getElementById("Peers_switch")) {
		peersVal = -1;
		document.getElementById("Peers_switch").elements["Peers_switch"][0].checked = true;
	}
    
	if (!skipRun) {
		runLayerQuery(); // rerun the query with this list cleared
	}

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
			color: getTypeColor[point.name]
		});
	}
	activityTypesChart.redraw();
    
};

function resetLayerQueryS() { // use the top reset button to reset everything
	console.log("RESETTING S");
	$('#keyword').val(''); //replace string in search box

	// reset everything else (skipRun avoids redundant queries; one runLayerQuery at the end)
	resetLayerQueryT(true);
	resetLayerQueryR(true);
	resetLayerQueryA(true);
	runLayerQuery(); // run the layer query
};

function showRegionsF() {
	if (document.getElementById('showRegions').checked == true) {
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Borders') || layer.id.includes('Routeviews')) {
				map.setLayoutProperty(layer.id, 'visibility', 'visible');
			}
		});

	} else {
		map.getStyle().layers.forEach(function(layer) {
			if (layer.id.includes('Borders') || layer.id.includes('Routeviews')) {
				map.setLayoutProperty(layer.id, 'visibility', 'none');
			}
		});

	}
}

const popup = new mapboxgl.Popup({
	closeButton: true,
	closeOnClick: true
  });

// handling the cursors
map.getCanvas().style.cursor = 'default';
map.on('mousedown', () => {
	map.getCanvas().style.cursor = 'grabbing';
});
map.on('dragstart', closeInfo); // close help panel if drag map
map.on('mouseup', () => {
	map.getCanvas().style.cursor = 'default';
});
map.on('mouseenter', 'routeviews-info', (e) => {
	map.getCanvas().style.cursor = 'pointer';
})
map.on('mouseleave', 'routeviews-info', (data) => {
	map.getCanvas().style.cursor = 'default';
})

// popup info on click
map.on('click', 'routeviews-info', (e) => {
	console.log(e)
	activityDetails(e)
})

   
//open popup - note featureover is a carto.js function, not a leaflet function.
function activityDetails(e) {
	const coordinates = e.features[0].geometry.coordinates.slice();
    var data = e.features[0].properties;
    
    // exchange name and link
    var exchangeName = data.name_long || data.name ||'N/A';
    var exchangeLink = "<a href='" + data.website + "' target='_blank' title='Open exchange page'>"+ exchangeName +"</a>";
    
		// handle dates
    var installedFormatted = '';
    if (data.collector_installed) {
        var installedDate = new Date(data.collector_installed);
        if (installedDate != 'Invalid Date') {
            installedFormatted = installedDate.toLocaleDateString();
        }
    }
    
	var removedText = "";
	if (data.collector_removed) {
		var removedDate = new Date(data.collector_removed);
		if (removedDate != 'Invalid Date') {
			removedText = `<br> Removed: ${removedDate.toLocaleDateString()}`;
		}
	}

	// Build collectors section handling multiple collectors
	var collectorsHtml = ""
	if (data.collector && collectorsData) {
		var collectorNames = data.collector.split(',').map(name => name.trim());
		collectorNames.forEach(function(collectorName) {
			// Find the collector in collectorsData
			var collector = collectorsData.features.find(function(feature) {
				return feature.properties.name === collectorName;
			});

			if (collector) {
				var collectorProps = collector.properties;
				var collectorLink = "<a href='http://archive.routeviews.org/" + collectorName + "/bgpdata/' target='_blank' title='Open BGPdata page'>" + collectorName + "</a>";
				var ipv4Html = collectorProps.ipv4 ? "<div style='padding-left:20px; text-indent:-10px;'>IPv4: " + collectorProps.ipv4.replaceAll(",", ', ') + "</div>" : "";
				var ipv6Html = collectorProps.ipv6 ? "<div style='padding-left:20px; text-indent:-10px;'>IPv6: " + collectorProps.ipv6.replaceAll(",", ', ') + "</div>" : "";
				collectorsHtml += "<h5>Collector: " + collectorLink + ipv4Html + ipv6Html + "</h5>";
			} else {
				// If collector not found in data, still show the name
				collectorsHtml += "<h5>Collector: " + collector + "</h5>";
			}
		});
	}

	// If still no collectors, show a message or empty section
	if (!collectorsHtml) {
		collectorsHtml = "<h5>Collector: No collector information available</h5>";
	}

	// region and country
	var region = data.rir_region || data.collector_rir_region || 'N/A';
	var country = data.collector_country || 'N/A';
	var countryFlag = '';
	if (country && country !== 'N/A') {
		countryFlag = "<img src='https://nsrc.org/nsrc_images/flags/" + country.toUpperCase() + ".gif' height='10px'";
	}

	popupContent = "<h4>Host: " + exchangeLink + "</span></h4>" +
		(installedFormatted ? "<h5>Installed: "+ installedFormatted + removedText + "</h5>" : "") +
		"<h5>Region: " + region + " <br>Country: " + country + " " + countryFlag + "</h5>" +
		collectorsHtml;
	popup.setLngLat(coordinates).setHTML(popupContent).addTo(map);
}

var tooltipSpan = document.getElementById('tooltip-span');

var setInitialCount = true;

//// Widget functions   

// properties in data
// {
//     collector: "getafix.mnl",
//     collector_country: "PH",
//     collector_id: undefined,
//     collector_installed: "2025-07-09T12:00:00Z",
//     collector_ipv4: "103.104.19.143,116.89.244.14,103.125.245.11",
//     collector_ipv6: "2401:fdc0::6447:1,2401:fdc0:0:1::6447:1,2401:fdc0:0:2::6447:1",
//     collector_label: "getafix.mnl",
//     collector_name: "getafix.mnl",
//     collector_removed: null,
//     collector_rir_region: "APNIC",
//     exchanges: "GetaFIX Manila,GetaFIX Cebu,GetaFIX Davao",
//     id: undefined,
//     name: "GetaFIX Cebu",
//     name_long: "GetaFIX Cebu - Philippines",
//     rir_region: "APNIC",
//     type: "exchange",
//     website: "https://getafix.ph"
// }

// update exchange types and regions arrays, also ID array for map.setFilter in rLQ()
function updateEventCounts(data){
	console.log('updateEventCounts()')
	typeCountList = {
		"exchange": 0,
		"multihop": 0
	}
	regionCountList = {
		"ARIN": 0,
		"LACNIC": 0,
		"AFRINIC": 0,
		"RIPE NCC": 0,
		"APNIC": 0
	}
	filteredDataIDs = []

	// sort through data and update arrays
	data.forEach(function(feature)  {
		// update region counts
		var region = feature.properties.rir_region
		if (region) {
			if (regionCountList.hasOwnProperty(region)) {
				regionCountList[region]++;
			} 
		}

		// update type counts
		var type = feature.properties.type
		if(type){
			if(typeCountList.hasOwnProperty(type)){
				typeCountList[type]++
			}
		}

		if (feature.properties.id != null && feature.properties.id !== undefined) {
			filteredDataIDs.push(String(feature.properties.id));
		}
	});

	// console.log(typeCountList)
	// console.log(regionCountList)	
}

function checkDate(fromDate, currentDate, toDate){
	if (!fromDate || !currentDate || !toDate) {
		return true; // if any of the dates are null, return true
	}
	fromDate = new Date(fromDate).getTime()
	toDate = new Date(toDate).getTime()
	currentDate = new Date(currentDate).getTime()
	if (isNaN(fromDate) || isNaN(currentDate) || isNaN(toDate)) {
		return true; // if any of the dates are not a number, return true
	}
	// console.log("vars =", fromDate, '<=', currentDate, '<=', toDate)
	return (fromDate <= currentDate && currentDate <= toDate)
}

function filterData(data){
	console.log('filterData()', data)
	// console.log(ScamperVal, RPKIval, BMPval, MultihopVal, IPval)
	// console.log(typeSelectionList)
	console.log(calStartDate, calEndDate)
	if(calStartDate == null){
		calStartDate == '1997-01-01'
	}
	if(calEndDate == null){
		let yourDate = new Date()
		calEndDate = yourDate.toISOString().split('T')[0]
	}


	
	let newData = data.features.filter(function (feature) {
		let peerCount = Number(feature.properties.collector_count || (feature.properties.collector ? feature.properties.collector.split(',').filter(Boolean).length : 0))
		let peersCondition = (peersVal == -1) ? true : (peersVal == 3 ? peerCount >= 3 : peerCount == peersVal)
		let multihopCondition = (MultihopVal != -1) ? ((MultihopVal == 1 && feature.properties.type === 'multihop') || (MultihopVal == 0 && feature.properties.type !== 'multihop')) : true
		let ip4Condition = (IPval == 4) ? (!feature.properties.collector_ipv6 || feature.properties.collector_ipv6 == "") : true
		let ip6Condition = (IPval == 6) ? (feature.properties.collector_ipv6 && feature.properties.collector_ipv6 != "") : true
		let regionCondition = regionSelectionList.length > 0 ? regionSelectionList.includes(feature.properties.rir_region) : true;
		let typeCondition = typeSelectionList.length > 0 ? (feature.properties.type && typeSelectionList.includes(feature.properties.type)) : true
		var searchCondition = searchTerm.length > 0 ? (
			
			feature.properties.name.toLowerCase().includes(searchTerm[0]) || 
			(feature.properties.collector_ipv4 && feature.properties.collector_ipv4.toLowerCase().includes(searchTerm[0])) || 
			(feature.properties.collector_ipv6 && feature.properties.collector_ipv6.toLowerCase().includes(searchTerm[0])) ||
			(feature.properties.collector && feature.properties.collector.toLowerCase().includes(searchTerm[0]))
		) : true
		
		// checkDate(calStartDate.toString(), installDate, calEndDate) &&
		let installDate = feature.properties.collector_installed || null
		let dateCondition = installDate ? checkDate(calStartDate, installDate, calEndDate) : true

		return dateCondition && searchCondition && regionCondition && typeCondition && peersCondition && multihopCondition && ip4Condition && ip6Condition
	});

	// console.log(newData)
	return newData
}

function chipsDistanceThresholdCheck(a, b, threshold) {
	// checks if chips are <= a certain distance threshold and returns bool
	const lngDiff = Math.abs(a.geometry.coordinates[0] - b.geometry.coordinates[0]);
	const latDiff = Math.abs(a.geometry.coordinates[1] - b.geometry.coordinates[1]);

	return lngDiff <= threshold && latDiff <= threshold
}

const stackThreshold = 0.12 // distance threshold to apply moveChips function

var baseLng = 10
var baseLat = 10
var baseActivity = null
var stackedChipCount = 0
const stackLatSpacing = 0.1 // arbitrary latitude spacing for stacked chips

function moveChips(jsonData){
	console.log('moveChips()')
	jsonData.sort((a, b) => {
		const lngDiff = a.geometry.coordinates[0] - b.geometry.coordinates[0];
		if (lngDiff !== 0) return lngDiff;
		return a.geometry.coordinates[1] - b.geometry.coordinates[1];
	});
	console.log('data sorted', jsonData)

	for(value in jsonData){
		var activity = jsonData[value]
		currentLng = activity.geometry.coordinates[0]
		currentLat = activity.geometry.coordinates[1]

		if(currentLng != 0 && currentLat != 0){
			if (baseActivity && chipsDistanceThresholdCheck(baseActivity, activity, stackThreshold)) {
				// console.log('[Routeviews stacking] stacked pair', {
				// 	base: baseActivity.properties ? baseActivity.properties.name : null,
				// 	stacked: activity.properties ? activity.properties.name : null,
				// 	baseCoordinates: baseActivity.geometry.coordinates,
				// 	stackedCoordinates: activity.geometry.coordinates,
				// 	lngDiff: Math.abs(currentLng - baseLng),
				// 	latDiff: Math.abs(currentLat - baseLat)
				// })
				activity.geometry.coordinates[0] = baseLng;
				activity.geometry.coordinates[1] = baseLat + ((stackedChipCount + 1) * stackLatSpacing);
				stackedChipCount += 1;
			} else {
				baseLng = currentLng;
				baseLat = currentLat;
				baseActivity = activity;
				stackedChipCount = 0;
			}
		}		
	}
	map.getSource('routeviewsInfo').setData({type: 'FeatureCollection', features: jsonData})
}

var searchTerm=[]

function runLayerQuery(search = null) {
    console.log('runLayerQuery()');
	// $('#keyword').val(''); //replace string in search box
	searchTerm.pop()
	if(search != null){
		searchTerm.push(search.toString().toLowerCase())
	}

	let filteredFeatures = filterData(mergedExchangesData || {features: []})
	$("#activity-count-result").text(Math.floor(filteredFeatures.length));

	// update type, region, and filteredDataIDs array
	updateEventCounts(filteredFeatures)
	// chip stacking
	let eventsCopy = structuredClone(mergedExchangesData?.features || [])
	moveChips(eventsCopy)

	// Build the filter expressions useing the same filter for both markers and labels
	let activeColorExpression;
	let activeLabelVisibilityExpression;
	let activeOpacityExpression;

	const inactiveFillColor = '#AAA';
	const inactiveLabelVisibility = 'none';
	const inactiveOpacity = 0.8;

	if (filteredDataIDs.length > 0) {
		activeColorExpression = [
			'case',
			['in', ['to-string', ['get', 'id']], ['literal', filteredDataIDs]],
			['match', ['get', 'type'], 'exchange', '#194B91', 'multihop', '#3A9F1D', '#000000'],
			inactiveFillColor
		];
		map.setFilter('exchangeLabels', [
			'in',
			['to-string', ['get', 'id']],
			['literal', filteredDataIDs]
		]);
		activeOpacityExpression = [
			'case',
			['in', ['to-string', ['get', 'id']], ['literal', filteredDataIDs]],
			1,
			inactiveOpacity
		];
	} else {
		// No matches: all points grey
		activeColorExpression = inactiveFillColor;
		map.setFilter('exchangeLabels', false);
		activeOpacityExpression = inactiveOpacity;
	}

	// Apply paint properties to grey out filtered points
	map.setPaintProperty('routeviews-info', 'circle-color', activeColorExpression);
	map.setPaintProperty('routeviews-info', 'circle-opacity', activeOpacityExpression);

	// refresh highcharts 
	var regionArray = Object.entries(regionCountList).sort((a, b) => b[1] - a[1]);	
	refreshRegionsWidget(regionArray);
	var typeArray = Object.entries(typeCountList).sort((a, b) => b[1] - a[1]);	
	refreshActivityTypesWidget(typeArray)


};

function buildRegionQuery() {
	// build the region SQL statements joined by "OR"s
	var sql = "(rir_region = '" + regionSelectionList[0] + "'";
	if (regionSelectionList.length > 1) {
		for (i = 1; i < regionSelectionList.length; i++) {
			sql = sql + " OR rir_region = '" + regionSelectionList[i] + "'";
		}
	}
	return sql + ")";
}

function buildTypeQuery() {
	// build the language aka type SQL statements joined by "OR"s
	var sql = "(type = '" + typeSelectionList[0] + "'";
	if (typeSelectionList.length > 1) {
		for (i = 1; i < typeSelectionList.length; i++) {
			sql = sql + " OR type = '" + typeSelectionList[i] + "'";
		}
	}
	return sql + ")";
}
var calStartDate = null;
var calEndDate = null;
var suppressDatePickerQuery = false;


//End time handlers //
//TEXT SEARCH HANDLER//
function setKeyword() {
	var keyword = $('#keyword').val();
	if (keyword == "") {
		return;
	}
	//"maintain filters" not checked, reset the selection graphs
	if (!document.getElementById("resetWidgets").checked) {
		resetLayerQueryR(true, true);
		resetLayerQueryA(true, true);
		resetLayerQueryT(true);
	}
	// run search
	runLayerQuery(keyword);
};




// Exchange type HANDLERS//
IPval = '-1';
MultihopVal = '-1';
peersVal = '-1'

function updateIPValue(){
    IPval = document.getElementById("IP_switch").elements["IP_switch"].value;
    console.log(document.getElementById("IP_switch").elements["IP_switch"].value);
    runLayerQuery();
}

function updateMultihopValue(){
    MultihopVal = document.getElementById("Multihop_switch").elements["Multihop_switch"].value;
    console.log(document.getElementById("Multihop_switch").elements["Multihop_switch"].value);
    runLayerQuery();
}

function updatePeersValue(){
	peersVal = Number(document.getElementById("Peers_switch").elements["Peers_switch"].value)
	runLayerQuery();
}

// END Exchange type HANDLERS


var input = document.getElementById("keyword");
input.addEventListener("keyup", function(event) {
	if (event.keyCode === 13) {
		event.preventDefault();
		document.getElementById("searchButton").onclick();
	}
});


// From BOX(-179.5 -89.9,179.3 82.3) to bounds object
function parseExtent(extent) {
	const floatRegex = /-?[0-9]\d*(\.\d+)?/g;
	const matches = extent.match(floatRegex);
	var w, s, e, n;
	w = (Number.parseFloat(matches[0]) > 180) ? 180 : Number.parseFloat(matches[0])
	w = (w < -180) ? -180 : w
	e = (Number.parseFloat(matches[2]) > 180) ? 180 : Number.parseFloat(matches[2])
	e = (e < -180) ? -180 : e
	s = (Number.parseFloat(matches[1]) > 85) ? 85 : Number.parseFloat(matches[1])
	s = (s < -85) ? -85 : s
	n = (Number.parseFloat(matches[3]) > 85) ? 85 : Number.parseFloat(matches[3])
	n = (n < -85) ? -85 : n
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
     map.on("zoomend", function(){
        zoomLev = map.getZoom();
        console.log(zoomLev);
    });


/// working with Pikaday date picker    https://github.com/Pikaday/Pikaday
var aStartDate;
var start_timepicker = new Pikaday({
	field: document.getElementById('startdatetimepicker'),
	//            defaultDate: moment().toDate(), // uses today
	defaultDate: new Date('1997, 01, 01'),
	firstDay: 0,
	setDefaultDate: true,
	//minDate: moment().toDate(),  // uses today
	minDate: new Date('1980, 01, 01'),
	maxDate: new Date('2100, 12, 31'),
	yearRange: [1980, 2100],
	showTime: true,
	format: 'MMM Do, YYYY',
	autoClose: false,
	use24hour: false,
	onSelect: function() {
		// moment date formatting https://momentjs.com/docs/#/displaying/format/
		// var thisDate = document.createTextNode(this.getMoment().format('Do MMMM YYYY') + ' '); // use to print or log
		aStartDate = this.getMoment();
		//document.getElementById('selected').innerHTML = aStartDate.format('YYYY-MM-DD');
		calStartDate = aStartDate.format('YYYY-MM-DD');
        console.log(calStartDate)
		if (!suppressDatePickerQuery) {
			runLayerQuery(); // run the layer query (no time involved)
		}
	}
});
var aEndDate;
var end_timepicker = new Pikaday({
	field: document.getElementById('enddatetimepicker'),
	defaultDate: moment().toDate(),  // uses today,
	firstDay: 0,
	setDefaultDate: true,
	minDate: new Date('1980,12,31'),
    maxDate: moment().toDate(),  // uses today
	//maxDate: new Date('2100, 12, 31'),
	yearRange: [1980, 2100],
	showTime: false,
	format: 'MMM Do, YYYY',
	autoClose: false,
	use24hour: false,
	onSelect: function() {
		// moment date formatting https://momentjs.com/docs/#/displaying/format/
		aEndDate = this.getMoment();
		// document.getElementById('selected').innerHTML = aDate.format('Do MMMM YYYY');
		calEndDate = aEndDate.format('YYYY-MM-DD');
		if (!suppressDatePickerQuery) {
			runLayerQuery(); // run the layer query (no time involved)
		}
	}
});

var takeScreenShot = function(fileType) {
	var mapEl = document.getElementById("map");
	map.resize();

	// draw legend
	var dpr = window.devicePixelRatio || 1;
	var exportWidth = mapEl.clientWidth;
	var exportHeight = mapEl.clientHeight;
	var tempcanvas = document.createElement('canvas');
	tempcanvas.width = Math.round(exportWidth * dpr);
	tempcanvas.height = Math.round(exportHeight * dpr);
	var context = tempcanvas.getContext('2d');
	context.setTransform(dpr, 0, 0, dpr, 0, 0);

	context.fillStyle = "#ffffff";
	context.fillRect(0, 0, exportWidth, exportHeight);
	context.drawImage(map.getCanvas(), 0, 0, exportWidth, exportHeight);

	var regions = '';
	if (regionSelectionList.length == 0) {
		regions = "All regions";
	} else {
		regions = regionSelectionList.join(', ');
	}

	var startLabel = calStartDate == null ? 1996 : calStartDate;
	var endLabel = calEndDate == null ? 2030 : calEndDate;
	var typeLines = [];
	for (var a in getTypeColor) {
		if (typeSelectionList.includes(a) || typeSelectionList.length == 0) {
			typeLines.push({ label: a, color: getTypeColor[a] });
		}
	}

	var pad = 10;
	var lineH = 16;
	var boxW = 220;
	var boxH = pad * 2 + 22 + lineH * 3 + typeLines.length * lineH + 8;
	var boxX = 8;
	var boxY = exportHeight - boxH - 8;

	context.fillStyle = "rgba(255, 250, 250, 0.95)";
	context.strokeStyle = "#cccccc";
	context.lineWidth = 1;
	roundRect(context, boxX, boxY, boxW, boxH, 12);
	context.fill();
	context.stroke();

	var textX = boxX + pad;
	var textY = boxY + pad + 12;
	context.fillStyle = "#333333";
	context.font = "bold 14px 'Open Sans', Helvetica, Arial, sans-serif";
	context.fillText("Routeviews Exchanges", textX, textY);

	textY += lineH + 2;
	context.font = "12px 'Open Sans', Helvetica, Arial, sans-serif";
	context.fillText(startLabel + " to " + endLabel, textX, textY);

	textY += lineH + 4;
	context.font = "bold 12px 'Open Sans', Helvetica, Arial, sans-serif";
	context.fillText("Region Filters:", textX, textY);
	textY += lineH;
	context.font = "12px 'Open Sans', Helvetica, Arial, sans-serif";
	context.fillText(regions, textX, textY);

	textY += lineH + 4;
	context.font = "bold 12px 'Open Sans', Helvetica, Arial, sans-serif";
	context.fillText("Exchange type:", textX, textY);
	for (var i = 0; i < typeLines.length; i++) {
		textY += lineH;
		context.beginPath();
		context.fillStyle = typeLines[i].color;
		context.arc(textX + 5, textY - 4, 5, 0, Math.PI * 2);
		context.fill();
		context.fillStyle = "#333333";
		context.font = "12px 'Open Sans', Helvetica, Arial, sans-serif";
		context.fillText(typeLines[i].label, textX + 16, textY);
	}

	// attribution
	var attrib = "NSRC | UO InfoGraphics Lab | PeeringDB | © Mapbox © OpenStreetMap";
	context.font = "11px 'Open Sans', Helvetica, Arial, sans-serif";
	context.fillStyle = "rgba(255,255,255,0.85)";
	var attribWidth = context.measureText(attrib).width;
	var attribX = exportWidth - attribWidth - 12;
	var attribY = exportHeight - 10;
	context.fillStyle = "rgba(0,0,0,0.45)";
	context.fillRect(attribX - 6, attribY - 12, attribWidth + 12, 18);
	context.fillStyle = "#ffffff";
	context.fillText(attrib, attribX, attribY);

	var link = $('#download').get(0);
	link.href = tempcanvas.toDataURL('image/png');

	if (fileType == 'png') {
		link.download = 'NSRCmap.png';
		link.click();
	} else {
		var pdf = new jsPDF({
			orientation: 'landscape',
			unit: 'px',
			format: [tempcanvas.width / 1.7, tempcanvas.height / 1.7]
		});
		pdf.addImage(link.href, 'PNG', 0, 0, tempcanvas.width / 1.7, tempcanvas.height / 1.7);
		pdf.save("NSRCmap.pdf");
	}
}

function roundRect(ctx, x, y, w, h, r) {
	var radius = Math.min(r, w / 2, h / 2);
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.arcTo(x + w, y, x + w, y + h, radius);
	ctx.arcTo(x + w, y + h, x, y + h, radius);
	ctx.arcTo(x, y + h, x, y, radius);
	ctx.arcTo(x, y, x + w, y, radius);
	ctx.closePath();
}