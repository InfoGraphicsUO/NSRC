var takeScreenShot = function(fileType) {
	// of dates are untouched they are null
	if (calStartDate == null || calEndDate == null) {
		calStartDate = 1996;
		calEndDate = 2030;
	}
	//region string
	var regions = '';
	for (i = 0; i < regionSelectionList.length; i++) {
		regions += regionSelectionList[i].replace(/ +(?= )/g, '').trim() + "<br>";
	}
	if (regions.length == 0) {
		regions = 'All regions'
	}
	// Lengend for save/print map functionality
	var legend = L.control({
		position: 'bottomleft'
	});
	legend.onAdd = function(map) {
		var div = L.DomUtil.create('div', 'info legend');
		// loop through our density intervals and generate a label with a colored square for each interval
		div.innerHTML = "<center><h4>Routeview Collectors</h4></center><br>" + calStartDate + " to " + calEndDate + "<br><h6><b>Region Filters:</b></h6>" + regions + "<h6><b>Collector type:</b></h6>"
		for (a in getTypeColor) {
			if (typeSelectionList.includes(a) || typeSelectionList.length == 0) {
				div.innerHTML += '<i style="color:' + getTypeColor[a] + ';" class="fas fa-circle fa-sm"></i> ' + a + '<br>';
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
					format: [tempcanvas.width, tempcanvas.height]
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
const getActivityColor = {
	"Cisco": '#194B91',
	"FRR": '#3A9F1D',
	"Quagga": '#F1A400'
}; //#3e393b grey


const getTypeColor = {
	"Cisco": '#194B91',
	"FRR": '#3A9F1D',
	"Quagga": '#F1A400'
};

//activity colors array. used by both the chart and the map.
var activityColors = [getActivityColor["Workshop"], getActivityColor["Assist with infrastructure"], getActivityColor["Presentation or Tutorial"], getActivityColor["Technical conference"]];

var typeColors = [getTypeColor["FRR"], getTypeColor["Quagga"], getTypeColor["Cisco"], '#000000'];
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

var sqlActivities1 = $('#sql_template1').html();
var sqlActivities2 = $('#sql_template2').html();
var sqlActivities = sqlActivities1 + sqlActivities2;
var activityDataset = new carto.source.SQL(sqlActivities);
var activityDataset2 = new carto.source.SQL(sqlActivities);
var activitiesDatasetForWidget = new carto.source.SQL(sqlActivities);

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
			text: 'Number of collectors'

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

var datapathNSRC = 'https://archive.routeviews.org/mapdata'
var collectorsData
// !! loading in data !!
$.ajax({
	url: datapathNSRC + '/collector.csv',
	type: "GET",
	dataType: "text",
	success: function (data) {
		// console.log(data)		
		// console.log("csv2geojson Object:", csv2geojson);
		csv2geojson.csv2geojson(data, {
            latfield: "lat",  
            lonfield: "lng",
            delimiter: ","
        }, function (err, geojson) {
            if (err) {
                console.error("Error converting CSV to GeoJSON:", err);
            } else {
				collectorsData = geojson
				console.log('collectors data =', collectorsData)
            }
        });
	},
	error:function(error){
		console.log(error)
	},
	cache: false
});

// initialize map  
var map = new mapboxgl.Map({
	container: 'map',
	style: styleLink,
	attributionControl: false,
	zoom: 1,
	maxZoom: 6
})

map.on('load', () => {
	console.log('here at load')
	map.addControl(new mapboxgl.AttributionControl({
        customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '            
    }));
	map.addControl(new mapboxgl.NavigationControl({
		showCompass: false
	}), 'top-right')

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
			'text-size': 18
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
	
	// adding routeviews data
	map.addSource('routeviewsInfo', {
		type: 'geojson',
		data: collectorsData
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
				"Cisco", '#194B91',
				"FRR", '#3A9F1D',
				"Quagga", '#F1A400',
				'#000000'
			]
		}
	})
	map.addLayer({
		'id': 'collectorLabels',
		'type': 'symbol',
		'source': 'routeviewsInfo',
		'layout': {
			'text-field': ['get', 'name'],
			'text-size': 12,
			'text-anchor': 'left',
		},
		'paint': {
			'text-color': [
				'match',
				['get', 'type'],
				"Cisco", '#194B91',
				"FRR", '#3A9F1D',
				"Quagga", '#F1A400',
				'#000000'
			],
			'text-halo-color': '#ffffff',
			'text-halo-width': 1,
			'text-translate': [10, 0]

			// 'text-halo-blur': 0.1
		}

	})

	console.log('runLayerQ() on load')
	runLayerQuery()
})

var customOptions = {
	autoClose: false,
	className: 'welcomePopup',
	pane: 'welcome'
}

function openInfo() {
	document.getElementById("helpPanel").style.display = "block"
}
function closeInfo(){
	// CLOSE IT UP !
	document.getElementById("helpPanel").style.display = "none"
}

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
			text: 'Number of collectors'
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

function resetLayerQueryR() {
	$('#keyword').val(''); //replace string in search box
	console.log("resetting");
	regionSelectionList = []; //clear selected list 
	runLayerQuery(); // rerun the query with this list cleared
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


// Set the collector counts iframe to go off on click 
peerTab = document.getElementById('peerCountTab')
peerTab.addEventListener('click', function(){
	graphContainer = document.getElementById('tab3')
	if (!graphContainer.querySelector('iframe')) {
		var iframe = document.createElement('iframe')
		iframe.src = 'CollectorCounts.html';
		iframe.frameborder = '0';
		graphContainer.appendChild(iframe)
	}
})

// Set the regional counts iframe to show on click of region tab
regionTab = document.getElementById('regionCountTab')
regionTab.addEventListener('click', function(){
	// console.log('region tab clicked')
	graphContainer = document.getElementById('tab2')
	if (!graphContainer.querySelector('iframe')) {
		var iframe = document.createElement('iframe')
		iframe.src = 'regionalCounts.html';
		iframe.frameborder = '0';
		graphContainer.appendChild(iframe)
	}
})


function resetLayerQueryT() {
	//console.log("resetting");
//	$('#keyword').val(''); //replace string in search box
	calStartDate = null;
	calEndDate = null;
    start_timepicker.setDate('1997, 01, 01');
    end_timepicker.setDate(moment().toDate());
	runLayerQuery(); // run the layer query (no time involved)
};

function resetLayerQueryA() {
	$('#keyword').val(''); //replace string in search box
	//console.log("resetting");
	typeSelectionList = []; //clear selected list 
    // reset filters
    RPKIval = '-1';
    document.getElementById("RPKI_switch")[0].checked=true;
    BMPval = '-1';
    document.getElementById("BMP_switch")[0].checked=true;
    IPval = '-1';
    document.getElementById("IP_switch")[0].checked=true;
    ScamperVal = '-1';
    document.getElementById("Scamper_switch")[0].checked=true;
    MultihopVal = '-1';
    document.getElementById("Multihop_switch")[0].checked=true;
    
    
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
			color: getTypeColor[point.name]
		});
	}
	activityTypesChart.redraw();
    
};

function resetLayerQueryS() { // use the top reset button to reset everything
	// console.log("resetting");
	$('#keyword').val(''); //replace string in search box

	// reset everything else
	resetLayerQueryT();
	resetLayerQueryR();
	resetLayerQueryA();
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
	const thisColor = getTypeColor[e.features[0].properties.type];
    var data = e.features[0].properties;
    var BGPlink = "<a href='http://archive.routeviews.org/" + data.name + "/bgpdata/' target='_blank' title='Open BGPdata page'>"+ data.name +"</a>";
	// set up email content
    var installedFormatted = new Date(data.installed).toLocaleDateString()
	var emailTo = "help@routeviewer.com";
	var emailSub = 'RouteViews Peering Request';
	var emailBod = 'Hello RouteViews,%0A%0AWe would like to peer with you at ' + data.name + '%0A%0A---Peering Information---' + '%0AOrganization Name: '+ '%0AEmail address: ' + '%0AAS%23: ' + '%0AIPv4: ' + '%0AIPv6: ' +'%0A%0A---RouteViews Collector Information---' + '%0ARouteViews AS%23: 6447 ' + '%0APeeringDB Entry: https://www.peeringdb.com/net/3367' + '%0ACollector IPv4: ' + data.ipv4 + '%0ACollector IPv6: ' + data.ipv6;

	popupContent = "<h4>Host: " + BGPlink + "</span></h4>" +"<h5>Installed: "+ installedFormatted + "<br> Type: <span style='color:" + thisColor + ";'>"+ data.type + "</span></h5>" + "<h5>Region: " + data.rir_region + " <br>Country: " + data.country + " </span>" +  "<img src='https://nsrc.org/nsrc_images/flags/" + data.country.toUpperCase() + ".gif' height='10px'" + "</h5>" + "<h5>Collector:<div style='padding-left:20px; text-indent:-10px;'>IPV4: "+ data.ipv4.replaceAll(",", ', ') + "</div><div style='padding-left:20px; text-indent:-10px;'>IPV6: " + data.ipv6.replaceAll(",", ', ') + "</div></h5> <h5>BMP: " + Boolean(data.bmp).toString().toUpperCase() + "<BR>RPKI: " + Boolean(data.rpki).toString().toUpperCase() + "<BR>Scamper: " + Boolean(data.scamper).toString().toUpperCase()+ "<BR>Multihop: " + Boolean(data.multihop).toString().toUpperCase()+ "<BR>IX Speed: " + data.ix_speed + " Mbps </h5>" + "<h5> <a href='mailto:help@routeviews.org?subject=" + emailSub + '&body=' + emailBod + "' target='_blank'>Send custom peer request</a></h5>";
	popup.setLngLat(coordinates).setHTML(popupContent).addTo(map);
}

var tooltipSpan = document.getElementById('tooltip-span');

var setInitialCount = true;

//// Widget functions   

//fullscreen button
function expandTools(){
    //Hardcoded vh values, could use attributes to keep styling dynamic instead
    if ($('#tools').css('top') == '0px') 
    {
        $('#infoWidget').css('z-index', '1000');
        $('#tools').css('top', '55vh');
        $('#tools').css('padding-top', '0px');
        $('#tools').css('height', '45vh');
        $('iframe').css('height', '45vh');
    } else {
        $('#infoWidget').css('z-index', '');
        $('#tools').css('top', '0vh');
        $('#tools').css('padding-top', '20px');
        $('#tools').css('height', '100vh');
        $('#infoWidget').css('z-index', '0');
        $('iframe').css('height', '100vh');
    }
    

}

// properties in data
// {
//     "id": 1,
//     "name": "route-views.flix",
//     "label": "flix",
//     "type": "FRR",
//     "country": "US",
//     "rir_region": "ARIN",
//     "ipv4": "206.41.108.119",
//     "ipv6": "2001:504:40:108::1:119",
//     "bmp": "1",
//     "rpki": "1",
//     "ix_speed": 1000,
//     "multihop": "0",
//     "installed": "2018-01-19 16:00:00",
//     "removed": "0000-00-00 00:00:00",
//     "scamper": "1"
// }

// update collector types and regions array
function updateEventCounts(data){
	console.log('updateEventCounts()')
	typeCountList = {
		"FRR": 0,
		"Quagga": 0,
		"Cisco": 0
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

		filteredDataIDs.push(feature.properties.id)
	});

	// console.log(typeCountList)
	// console.log(regionCountList)	
}

function checkDate(fromDate, currentDate, toDate){
	fromDate = new Date(fromDate).getTime()
	toDate = new Date(toDate).getTime()
	currentDate = new Date(currentDate).getTime()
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
		let scamperCondition = (ScamperVal != -1) ? feature.properties.scamper == ScamperVal : true
		let rpkiCondition = (RPKIval != -1) ? feature.properties.rpki == RPKIval : true
		let bmpCondition = (BMPval != -1) ? feature.properties.bmp == BMPval : true
		let multihopCondition = (MultihopVal != -1) ? feature.properties.multihop == MultihopVal : true
		let ip4Condition = (IPval == 4) ? feature.properties.ipv6 == "" : true
		let ip6Condition = (IPval == 6) ? feature.properties.ipv6 != "" : true
		let regionCondition = regionSelectionList.length > 0 ? regionSelectionList.includes(feature.properties.rir_region) : true;
		let typeCondition = typeSelectionList.length > 0 ? typeSelectionList.includes(feature.properties.type) : true
		var searchCondition = searchTerm != "" ? (feature.properties.name.toLowerCase().includes(searchTerm) || feature.properties.ipv4.toLowerCase().includes(searchTerm) || feature.properties.ipv6.toLowerCase().includes(searchTerm)) : true
		
		// checkDate(calStartDate.toString(), installDate, calEndDate) &&
		let installDate = feature.properties.installed

		return checkDate(calStartDate, installDate, calEndDate) && searchCondition && regionCondition && typeCondition && scamperCondition && rpkiCondition && bmpCondition && multihopCondition && ip4Condition && ip6Condition
	});

	// console.log(newData)
	return newData
}

var baseLng = 10
var baseLat = 10
const shiftFactor = 0.3 // increase total lat shift value with each successive event in a city
var shiftValue = 0.3 // latitude increase for each successive event in a city (.3, .6, .9, etc with a shiftFactor of .3)
const baseShift = 0.3
function moveChips(jsonData){
	console.log('moveChips()')
	jsonData.sort((a, b) => {
		const cityA = a.properties.label.toLowerCase();
		const cityB = b.properties.label.toLowerCase();
		return cityA.localeCompare(cityB);
	});
	console.log('data sorted', jsonData)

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
	map.getSource('routeviewsInfo').setData({type: 'FeatureCollection', features: jsonData})
}

var searchTerm=[]
function addCollectorLabels(data){
	console.log('addCollectorLabels()')
	// need to delete/refresh here?
	console.log(data)
	// for(value in jsonData){
	// }

}

function runLayerQuery(search = null) {
    console.log('runLayerQuery()');
	$('#keyword').val(''); //replace string in search box
	searchTerm.pop()
	if(search != null){
		searchTerm.push(search.toString().toLowerCase())
	}

	let filteredFeatures = filterData(collectorsData)
	$("#activity-count-result").text(Math.floor(filteredFeatures.length));

	// update type, region, and filteredDataIDs array
	updateEventCounts(filteredFeatures)
	// chip stacking
	let eventsCopy = structuredClone(filteredFeatures)
	moveChips(eventsCopy)

	// filter data from filteredDataIDs created in updateEventCounts()
	map.setFilter('routeviews-info', [
		'match',
		['get', 'id'],
		filteredDataIDs, 
		true,
		false
	]);


	console.log(map.getSource('routeviewsInfo')._data.features)

	addCollectorLabels(map.getSource('routeviewsInfo')._data.features)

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


//End time handlers //
//TEXT SEARCH HANDLER//
function setKeyword() {
	var keyword = $('#keyword').val();
	if (keyword == "") {
		return;
	}
	//"maintain filters" not ckecked, reset the selection graphs
	if (!document.getElementById("resetWidgets").checked) {
		resetLayerQueryR();
		resetLayerQueryA();
		resetLayerQueryT();
	}
	// run search
	runLayerQuery(keyword);
};




// Collector type HANDLERS//
RPKIval = '-1';
BMPval = '-1';
IPval = '-1';
ScamperVal = '-1';
MultihopVal = '-1';
function updateRPKIValue(){
    RPKIval = document.getElementById("RPKI_switch").elements["RPKI_switch"].value;
    console.log(document.getElementById("RPKI_switch").elements["RPKI_switch"].value);
    runLayerQuery();
}

function updateBMPValue(){
    BMPval = document.getElementById("BMP_switch").elements["BMP_switch"].value;
    console.log(document.getElementById("BMP_switch").elements["BMP_switch"].value);
    runLayerQuery();
}

function updateIPValue(){
    IPval = document.getElementById("IP_switch").elements["IP_switch"].value;
    console.log(document.getElementById("IP_switch").elements["IP_switch"].value);
    runLayerQuery();
}

function updateScamperValue(){
    ScamperVal = document.getElementById("Scamper_switch").elements["Scamper_switch"].value;
    console.log(document.getElementById("Scamper_switch").elements["Scamper_switch"].value);
    runLayerQuery();
}

function updateMultihopValue(){
    MultihopVal = document.getElementById("Multihop_switch").elements["Multihop_switch"].value;
    console.log(document.getElementById("Multihop_switch").elements["Multihop_switch"].value);
    runLayerQuery();
}


// END Collector type HANDLERS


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
		runLayerQuery(); // run the layer query (no time involved)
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
		runLayerQuery(); // run the layer query (no time involved)
	}
});
