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

// Regions colors for HighChart
var regionsColors = [getRegionColor["ARIN"], getRegionColor["LACNIC"], getRegionColor["APNIC"], getRegionColor["AFRINIC"], getRegionColor["RIPE NCC"]];


// Highcharts code
var typeSelectionList = [];
var regionSelectionList = [];
//var sqlActivities = 'SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, name,installed,installed_string,type,ipv4,ipv6,bmp,rpki,ix_speed FROM collectors_1';

var sqlActivities1 = $('#sql_template1').html();
var sqlActivities2 = $('#sql_template2').html();
var sqlActivities = sqlActivities1 + sqlActivities2;
var activityDataset = new carto.source.SQL(sqlActivities); // colored dots
var activityDataset2 = new carto.source.SQL(sqlActivities); // grey dots
var activitiesDatasetForWidget = new carto.source.SQL(sqlActivities); // bars

//** BOUNDS **// 
// bounds example: https://bl.ocks.org/ivanmalagon/4c6607df493cca652624e094568593ec  from https://gis.stackexchange.com/questions/274352/fitting-bounds-with-carto-js
var apiKey = 'Kh6_wqgbj-uRyasn1tqvUQ'; // RouteviewsKey
var username = 'infographics';
var previousPoint = null;
/* // removed widget
var activityTypesChart = new Highcharts.chart({
	chart: {
		reflow: true,
		renderTo: 'activityTypesChart',
		type: 'bar',
		height: 120,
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
			pointPadding: 0 //wider bars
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
*/




// home extent  
var lat = 0;
var lng = 0; // -40 for activity map
var zoom = 2;
if (L.Browser.mobile) {
	var lng = 0;
	zoom = 0;
}
// initialize map  
var map = L.map('map', {
	zoomControl: false,
	attributionControl: false,
	dragging: !L.Browser.mobile,
	zoomSnap: 1
}).setView([lat, lng], zoom); // uses a custom zoom control
// map initialization, set limits if NOT on mobile
if (!L.Browser.mobile) {
	map.setMaxBounds([
		[-90, -225],
		[80, 225]
	]);
	map.setMinZoom(1);
	map.setMaxZoom(6);
}

// new pane so welcome popups stays over other popups
map.createPane('welcome');
map.getPane('welcome').style.zIndex = 999999; // standard popup pane in Z-index 700

//centroid for the welcome popup
var circle = L.circle([-35, 0], {
	color: 'transparent',
	fillColor: 'transparent',
	fillOpacity: 0,
	radius: 1,
	pane: 'welcome'
}).addTo(map);
var customOptions = {
	autoClose: false,
	className: 'welcomePopup',
	pane: 'welcome'
}

// get firefox version to check for 
var thisBRowser = navigator.userAgent.indexOf("Firefox");
var match = navigator.userAgent.match(/Firefox\/([0-9]+)\./);
var ver = match ? parseInt(match[1]) : 0;
if (thisBRowser > 0 && ver == 64) {
	circle.bindPopup("<h4>It looks like your Firefox is out of date. The map filter tools may not work correctly.<br>Please restart Firefox to update to the latest version.</h4>").openPopup();
} else {
	circle.bindPopup("<h3>Map info and instructions</h3><h4><p>This map is interactive. Zoom using a mouse scroll or the zoom buttons. Click and drag to pan.</p><p>Click individual collectors for details.</p><p><b>Map filter tab</b></p><p>From this tab, filter collectors shown on the map by selecting toggles or clicking the graphs. To select multiple graph values, hold down <small><b>SHIFT</b></small> then click multiple bars.</p><p>Search for collectors by IP or name (such as <i>gixa</i>).</p><p><b>Peers by region, Peer count RIB cont, and Prefix count tabs</b></p> <p>These tabs show historical timelines of the peering data. Change the time shown, using the date selection buttons, by dragging the handles below the graph, or by manually entering dates.</p> </p>Click on the legend to toggle lines on/off.<p><p>Use the collector dropdown to display data for a specific collector.</p> <p>Return to these instructions by clicking <i class='fa fa-info-circle infoButton'></i>.</p></h4>", customOptions)
    //info window not open by default
	// if (!L.Browser.mobile) { // open the welcome window on desktop only
	// 	circle.openPopup();
	// }
}

function openInfo() {
	map.setView([lat, lng], zoom); // recenter
	circle.openPopup();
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
var zoomHome = new L.Control.zoomHome();
zoomHome.addTo(map);
// activity layer
var client = new carto.Client({
	apiKey: 'Kh6_wqgbj-uRyasn1tqvUQ', // Routviews2 Key
	username: 'infographics'
});
// base layers
var client2 = new carto.Client({
	apiKey: 'Kh6_wqgbj-uRyasn1tqvUQ', // Routviews2 Key
	username: 'infographics'
});

var attr = L.control({
	position: 'bottomright'
});
// Map attribution
//attr.onAdd = function(map) {
//	var div = L.DomUtil.create('attr', 'attr');
//	div.innerHTML = 'Interactive map created by <a href="https://infographics.uoregon.edu/">UO InfoGraphics Lab, Department of Geography</a> | <a href="https://carto.com/developers/carto-js/v3/">CARTO.js</a> | <a href="https://www.highcharts.com/">HighCharts</a> | <a href="https://leafletjs.com/">Leaflet</a>'
//	return div;
//};
//attr.addTo(map);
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
var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, region, registry, hyperlink FROM iana_regions`
var sqlCountryBound = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, sovereignt, name, name_lng, iso_a2, iso_a3, rir_region, country, url FROM country_bound`
var sqlStateBound = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM ne_50m_admin_1_states`
var sqlOcean = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM ne_50m_ocean`
//var SQLianapeercountipv4 = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, registry, jan_15_201, feb_15_201, mar_15_201 FROM ianapeercount_pt_2019_ipv4`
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
// country layer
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
           	text-fill: ramp([rir_region], (` + countryLabelColors + `), ("AFRINIC", "RIPE NCC", "LACNIC","APNIC","ARIN","Antarctica"), "=");
            text-opacity: 1;
            text-allow-overlap: false;
            text-wrap-width: 30;
            text-wrap-before: true;
            text-placement: point;
            point-placement: interior;
            text-placement-type: simple;
            text-avoid-edges: false;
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
            [name="United States of America"]{
                [zoom>=4]{
                        text-wrap-width: 70;
                        text-label-position-tolerance: 100;
                        text-placement-type: dummy;
                        text-dy: -35;
                        text-dx: 0;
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
	featureClickColumns: ['iso_a2', 'country', 'url', 'rir_region']
});
var countryBorderLayer = new carto.layer.Layer(countryBoundDataset, countryBorder);
//    // can be used to color or report # of Events per countries. not currently being used.
     var activityBycountry = new carto.dataview.Formula(activityDataset, 'country', {
     operation: carto.operation.COUNT
   });
   //console.log(typeof activityBycountry);
// pop up for country values 
// if (!L.Browser.mobile) { // show providers on desktop only
// 	const popupCountry = L.popup(countryBoundLayer);
// 	// //open popup - note featureover is a carto.js function, not a leaflet function.
// 	countryBoundLayer.on('featureClicked', function(featureEvent) {
// 		popupCountry.setLatLng(featureEvent.latLng);
// 		if (!popupCountry.isOpen()) {
// 			popupCountry.setContent("<h5>country: " + featureEvent.data.country + "</b></a><br><br>rir_region: " + featureEvent.data.rir_region  + "</b></a></h5>");
// 			popupCountry.openOn(map);
// 		}
// 	});
// }




// End country layer

// **  iana peer count ipV4  **
//var ianaPV_IV4Dataset = new carto.source.SQL(SQLianapeercountipv4);
//var ianaPV_IV4Style = new carto.style.CartoCSS(`
//        #layer {
//          marker-width: 20;
//          marker-fill: ramp([registry], (` + regionLabelColors + `), ("AFRINIC", "APNIC", "ARIN", "LACNIC", "RIPE NCC"), "=");
//          marker-fill-opacity: 0.7;
//          marker-allow-overlap: true;
//          marker-line-color:  ramp([registry], (` + regionLabelColors + `), ("AFRINIC", "APNIC", "ARIN", "LACNIC", "RIPE NCC"), "=");
//          marker-line-opacity: 1;
//        }
//     `);
//
//var ianaPV_IV4Layer = new carto.layer.Layer(ianaPV_IV4Dataset, ianaPV_IV4Style, {
//	featureClickColumns: ['registry', 'jan_15_201', 'feb_15_201', 'mar_15_201']
//});
//
////open popup - note featureover is a carto.js function, not a leaflet function.
//function ianaPV_IV4Details(featureEvent) {
//	popup2.setLatLng(featureEvent.latLng);
//	const thisColor = getRegionColor[featureEvent.data.registry];
////    const bmpBool = ;
//	//      var this_start_date= featureEvent.data.start_date;
//	//      console.log(this_start_date.toLocaleDateString("en-US"))
//	//date formatting conditional on if start and end dates are the same
//	if (featureEvent.data.start_date_string == featureEvent.data.end_date_string) {
//		popup2.setContent("<h4><span style='color:" + thisColor + ";'>" + featureEvent.data.registry + " 2019 peers</span></h4> <img src='img/"+featureEvent.data.registry+"_2019_graph.png' width='250'>");
//                        
//		popup2.openOn(map);
//	}
//}
//ianaPV_IV4Layer.on('featureClicked', function(featureEvent) {
//	ianaPV_IV4Details(featureEvent);
//});
//// close popup. Note, using this method, you can't roll over the popup because it closes
////ianaPV_IV4Layer.on('featureOut', function(featureEvent) {
////	//$("#sidebar").css( "opacity", 1);
////	if (popup2 && map) {
////		map.closePopup(popup2);
////	}
////});
//
//// end ianapeercount ipV4 layer 

// Regions lablels
//background regions
var regionsDatasetForBoundaries = new carto.source.SQL(sqlRegions);
var regionsLabelStyle;
//    if (!L.Browser.mobile){ // desktop style    
regionsLabelStyle = new carto.style.CartoCSS(`
        #layer{
            text-name: [registry];
            text-face-name: "Lato Bold";
            text-transform: uppercase;
            text-character-spacing: 3;
            text-fill: ramp([registry], (` + regionLabelColors + `), ("AFRINIC", "APNIC", "ARIN", "LACNIC", "RIPE NCC"), "=");
            text-label-position-tolerance: 100;
            text-allow-overlap: true;
            text-wrap-width: 40;
            text-placement: point;
            text-placement-type: simple;
            text-dy: -10;
            text-line-spacing:3;
            text-size: 15;
           
          [zoom >= 4] {
            text-character-spacing: 6;
            text-size: 22;
            text-placements: "NE,SE,NW,SW,S,N,E,W";
          }
          [zoom >= 5] {
            text-character-spacing: 10;
            text-size: 30;

          }
         #layer[registry="ARIN"]{
             text-placement-type: dummy;
             text-dy: -350;
             text-dx: -250;
             [zoom >= 3]{
                text-dy: -690;
                text-dx: -480;
              }
              [zoom >= 4]{
                text-dy: -1400;
                text-dx: -1060;
              }
             [zoom >= 5]{
                text-dy: -2700;
                text-dx: -2160;
              }
        }
    }
`);
//     } else{ // mobile style
//      regionsLabelStyle = new  carto.style.CartoCSS(`
//        #layer[region!="Central America and Caribbean"][zoom > 3]{
//            text-name: [region];
//            text-face-name: "Lato Bold";
//            text-transform: uppercase;
//            text-character-spacing: 3;
//            text-fill: ramp([region], (`+regionLabelColors+`), ("Africa", "Europe", "Middle East", "Central America and Caribbean", "South America","Oceania","North America","Asia","Antarctica"), "=");
//            text-label-position-tolerance: 100;
//            text-allow-overlap: false;
//            text-wrap-width: 30;
//            text-placement: point;
//            text-placement-type: simple;
//            text-dy: -10;
//            text-line-spacing:3;
//            text-size: 13;
//           
//          [zoom >= 4] {
//            text-character-spacing: 6;
//            text-size: 17;
//            text-placements: "NE,SE,NW,SW,S,N,E,W";
//          }
//        [zoom >= 5] {
//            text-character-spacing: 10;
//
//          }
//    }
//        #layer[region="Middle East"]{
//             text-placement-type: dummy;
//             text-dy: 0;
//             [zoom >= 3]{
//                 text-dy: 5;
//                 text-dx: -5;
//              }
//              [zoom >= 4]{
//                 text-size: 15;
//                 text-dy: 0;
//                 text-dx: -35;
//              }
//             [zoom >= 5]{
//                 text-size: 17;
//                 text-dy: 0;
//                 text-dx: -25;
//              }
//        }
//        #layer[region="Africa"]{
//             text-placement-type: dummy;
//             [zoom >= 4]{
//                 text-dy: -35;
//              }
//        }
//        #layer[region="Oceania"] {
//          text-placement-type: dummy;
//          text-dy: -30;
//          text-dx: -20;
//          [zoom > 2] {
//            text-dy: -60;
//            text-dx: -60;
//          }
//          [zoom > 3] {
//            text-dy: -120;
//            text-dx: -120;
//          }
//          [zoom > 4] {
//            text-dy: -240;
//            text-dx: -240;
//          }
//          [zoom > 5] {
//            text-dy: -500;
//            text-dx: -500;
//          }
//          [zoom > 6] {
//            text-dy: -1000;
//            text-dx: -1000;
//          }
//          [zoom > 7] {
//            text-dy: -2000;
//            text-dx: -2000;
//          }
//        }
//     #layer[region="Europe"] {
//          text-placement-type: dummy;
//          [zoom > 2] {
//            text-dx: -40;
//          }
//          [zoom > 3] {
//            text-dx: -100;
//          }
//          [zoom > 4] {
//            text-dx: -240;
//          }
//        }
//      `);
//     }
var regionsStyle = new carto.style.CartoCSS(`
        #layer::glow{ 
          line-join: round;
          line-cap: round;
        }

        #layer::glow[registry="AFRINIC"] {
         ::crop{
            line-opacity: 1;
            polygon-opacity:0.3;
            line-width: 10;
            image-filters: agg-stack-blur(10,10);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: ` + getRegionColor["AFRINIC"] + `;
            polygon-fill: ` + getRegionColor["AFRINIC"] + `;
        }
        #layer::glow[registry="RIPE NCC"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }
            line-color: ` + getRegionColor["RIPE NCC"] + `;
            polygon-fill: ` + getRegionColor["RIPE NCC"] + `;
        }
        #layer::glow[registry="LACNIC"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["LACNIC"] + `;
            polygon-fill: ` + getRegionColor["LACNIC"] + `;
        }
        #layer::glow[registry="APNIC"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 10;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["APNIC"] + `;
            polygon-fill: ` + getRegionColor["APNIC"] + `;
        }
        #layer::glow[registry="ARIN"] {
          ::crop{
            polygon-opacity:0.3;
            line-width:5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; 
          }         
            line-color: ` + getRegionColor["ARIN"] + `;
            polygon-fill: ` + getRegionColor["ARIN"] + `;
        }

      `);
var regionsLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsStyle);
var regionsLabelLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsLabelStyle);
// end region background layer 


// regions chart dataview
var regionsDatasetForWidget = new carto.source.SQL(sqlActivities);
var regionsDataview = new carto.dataview.Category(regionsDatasetForWidget, 'rir_region', {
	limit: 100
});
var numberOfRegions = new carto.dataview.Formula(activityDataset, 'rir_region', {
	operation: carto.operation.COUNT
});
regionsDataview.on('dataChanged', function(newData) {
	// console.log("here 7");
	var regionsVar = newData.categories.map(function(category) {
		return [category.name, category.value];
	}).sort(function(a, b) {
		return b[1] - a[1]
	});
	refreshRegionsWidget(regionsVar);
	// console.log("here 6");
});

function refreshRegionsWidget(regionsVar) {
	regionsChart.series[0].setData(regionsVar, true);
	 // console.log("here 3");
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
    //TypeVal = '-1';
    //document.getElementById("Type_switch")[0].checked=true;
    // Type checkboxes
    for (i = 0; i < $('.Type_switch').length; i++) {
		// Check them all
		$("#Type_switch_"+i).checked = true;

	}
    
	runLayerQuery(); // rerun the query with this list cleared
	
/* // removed widget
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
*/    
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
		regionsLayer.show();
		countryBorderLayer.hide();
	} else {
		regionsLayer.hide();
		countryBorderLayer.show();
	}
}
//    function showCities() {
//            if (document.getElementById('showCities').checked == true) 
//            {
//              cityLayer.show();
//            } else {
//              cityLayer.hide();
//            }
//          }

// find max peers and etc
// something like this view... calculated once on load.
// var activityBycountry = new carto.dataview.Formula(activityDataset, 'country', {
//      operation: carto.operation.COUNT
//      }


var activityStyle;
if (L.Browser.mobile) { // circle sizes on mobile
	activityStyle = new carto.style.CartoCSS(`
        #layer {
          marker-width: ramp([num_peers], range(5, 16), quantiles(5));
          marker-fill:  ramp([percent_coverage], (#6cc08b,#4c9b82,#217a79,#105965,#074050), quantiles(5));
          marker-fill-opacity: 1;
          marker-allow-overlap: true;
          marker-line-width: 0.5;
          marker-line-color: #FFFFFF;
          marker-line-opacity: 0.5;
          [zoom > 2] {
            marker-width: 8;
          }
          [zoom > 3] {
            marker-width: ramp([num_peers], range(10, 18), quantiles(5));
          }
          [zoom > 5] {
            marker-width: ramp([num_peers], range(14, 22), quantiles(5));
          }
        }
      `);
} else { // circle sizes on desktop
	 activityStyle = new carto.style.CartoCSS(`
        #layer {
          marker-fill:  ramp([percent_coverage], (#6cc08b,#4c9b82,#217a79,#105965,#074050), (0.2,0.4,0.6,0.8,1.0));
          marker-fill-opacity: 1;
          marker-allow-overlap: true;
          marker-width: ramp([num_peers], range(5, 16), quantiles(5));
          marker-line-color: #FFFFFF;
          marker-line-opacity: 0.5;
          [zoom > 3] {
            marker-width: ramp([num_peers], range(10, 18), quantiles(5));
          }
          [zoom > 5] {
            marker-width: ramp([num_peers], range(14, 22), quantiles(5));
          }
        }
        #layer::labels {
          text-name: [label];
          text-face-name: 'DejaVu Sans Book';
          text-fill: ramp([percent_coverage], (#6cc08b,#4c9b82,#217a79,#105965,#074050), (0.2,0.4,0.6,0.8,1.0));
          text-size: 10;
          text-halo-radius: 0.75;
          text-halo-fill:white ;
          text-placement-type: simple;
          text-placements: "NW,SW,NE,SE,N,S,E,W";
          text-label-position-tolerance: 200;
          text-dy: 4;
          text-dx: 6;
          [zoom > 3] {
              text-size: 12;
              text-dy: 10;
              text-dx: 10;
          }
          [zoom > 5] {
                text-dy: 13;
                text-dx: 13;
          }
            
        }

      `);

 //        #layer {
 //          marker-fill: ramp([type], (` + typeColors + `), ("FRR", "Quagga", "Cisco"), "=");
 //          marker-fill-opacity: 1;
 //          marker-allow-overlap: true;
 //          marker-line-width: 0.5;
 //          marker-line-color: #FFFFFF;
 //          marker-line-opacity: 0.5;
 //          [zoom > 3] {
 //            marker-width: 18;
 //          }
 //          [zoom > 5] {
 //            marker-width: 22;
 //          }
 //        }
 //        #layer::labels {
 //          text-name: [label];
 //          text-face-name: 'DejaVu Sans Book';
 //          text-fill: ramp([type], (` + typeColors + `), ("FRR", "Quagga", "Cisco"), "=");
 //          text-size: 12;
 //          text-halo-radius: 0.75;
 //          text-halo-fill:white ;
 //          text-placement-type: simple;
 //          text-placements: "NW,SW,NE,SE,N,S,E,W";
 //          text-label-position-tolerance: 50;
 //          text-dy: 5.5;
 //          text-dx: 5.5;
 //          [zoom > 3] {
 //              text-size: 14;
 //              text-dy: 10;
 //              text-dx: 10;
 //          }
 //          [zoom > 5] {
 //                text-dy: 14;
 //                text-dx: 14;
 //          }
            
 //        }

 //      `);
   	activityStyleGrey = new carto.style.CartoCSS(`

        #layer {
          marker-width: 5;
          marker-fill: #A9A9A9;
          marker-allow-overlap: true;
          marker-line-width: 0.5;
          marker-line-color: #CCCCCC;
          marker-line-opacity: 0.5;
          [zoom > 3] {
            marker-width: 8;
          }
          [zoom > 5] {
            marker-width: 12;
          }
        }
      `);
}
 // HALO code for above CartoCSS if we want to put it back...
        // #layer::halo {
        //   marker-width: 25;
        //   marker-fill: ramp([type], (` + typeColors + `), ("FRR", "Quagga", "Cisco"), "=");
        //   marker-fill-opacity: 0.15;
        //   marker-line-opacity: 0;
        //   marker-allow-overlap: true;
        //   [zoom > 3] {
        //     marker-width: 30;
        //   }
        //   [zoom > 5] {
        //     marker-width: 36;
        //   }
        // }

var activityLayer = new carto.layer.Layer(activityDataset, activityStyle, {
//	featureClickColumns: ['activity', 'language', 'start_date', 'end_date', 'start_date_string', 'end_date_string', 'city', 'country', 'language', 'countrycode'],
	featureOverColumns:['name','installed', 'installed_string', 'type', 'rir_region', 'country', 'ipv4','ipv6','bmp','rpki','ix_speed', 'num_peers','percent_coverage','scamper']
      });
var activityLayerGrey = new carto.layer.Layer(activityDataset2, activityStyleGrey );

const popup = L.popup({
	closeButon: false
});

//const labelopup = L.popup({
//    closeButon: false
//});

   
const popup2 = L.popup({
	closeButon: false
});


//open popup - note featureover is a carto.js function, not a leaflet function.
function activityDetails(featureEvent) {
	popup.setLatLng(featureEvent.latLng);
	const thisColor = getTypeColor[featureEvent.data.type];
    var data = featureEvent.data;

    var BGPlink = "<a href='http://archive.routeviews.org/" + data.name + "/bgpdata/' target='_blank' title='Open BGPdata page'>"+ data.name +"</a>";
	// set up email content
	var emailTo = "help@routeviewer.com";
	var emailSub = 'RouteViews Peering Request';
	var emailBod = 'Hello RouteViews,%0A%0AWe would like to peer with you at ' + data.name + '%0A%0A---Peering Information---' + '%0AOrganization Name: '+ '%0AEmail address: ' + '%0AAS%23: ' + '%0AIPv4: ' + '%0AIPv6: ' +'%0A%0A---RouteViews Collector Information---' + '%0ARouteViews AS%23: 6477 ' + '%0APeeringDB Entry: https://www.peeringdb.com/net/3367' + '%0ACollector IPv4: ' + data.ipv4 + '%0ACollector IPv6: ' + data.ipv6;

	popup.setContent("<h4>Host: " + BGPlink + "</span></h4>" +"<h5>Installed: "+ data.installed_string + "<br> Type: <span style='color:" + thisColor + ";'>"+ data.type + "</span></h5>" + "<h5>Region: " + data.rir_region + " <br>Country: " + data.country + " </span>" +  "<img src='https://nsrc.org/nsrc_images/flags/" + data.country.toUpperCase() + ".gif' height='10px'" + "</h5>" + "<h5>Collector:<br> &nbsp;&nbsp;IPV4: "+ data.ipv4 + "<br>&nbsp;&nbsp;IPV6: " + data.ipv6 + "</h5> <h5>BMP: " + Boolean(data.bmp).toString().toUpperCase() + "<BR>RPKI: " + Boolean(data.rpki).toString().toUpperCase() + "<BR>Scamper: " + Boolean(data.scamper).toString().toUpperCase()+ "<BR>IX Speed: " + data.ix_speed + " Mbps" + " </h5>"+ "<BR>Num peers: " + data.num_peers + " (Sample data)<BR>% coverage: " + data.percent_coverage + " (Sample data)</h5>" + "<h5> <a href='mailto:help@routeviews.org?subject=" + emailSub + '&body=' + emailBod + "' target='_blank'>Send custom peer request</a> </h5>");
	popup.openOn(map);
}

var tooltipSpan = document.getElementById('tooltip-span');
//
//window.onmousemove = function (e) {
//    var x = e.clientX,
//        y = e.clientY;
//    tooltipSpan.style.top = (y + 20) + 'px';
//    tooltipSpan.style.left = (x + 20) + 'px';
//};

//activityLayer.on('featureOver', function(featureEvent) {
//	 $('#map').css('cursor', 'pointer', '!important');
//    // for possible tooltip
////        var x = featureEvent.position.x,
////            y = featureEvent.position.y;
////     console.log(x)
////        tooltipSpan.style.top = (y + 20) + 'px';
////        tooltipSpan.style.left = (x + 20) + 'px';
//});
//
//activityLayer.on('featureOut', function(featureEvent) {
//	 $('#map').css('cursor', 'all-scroll', '!important');
//});

activityLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'pointer', '!important');
})

activityLayer.on('featureClicked', function(featureEvent) {
	activityDetails(featureEvent);
});
// close popup. Note, using this method, you can't roll over the popup because it closes
// activityLayer.on('featureOut', function(featureEvent) {
// 	//$("#sidebar").css( "opacity", 1);
// 	if (popup && map) {
// 		map.closePopup(popup);
// 	}
// });
activityLayer.on('featureClicked', function(featureEvent) {
	activityDetails(featureEvent);
});
var activityTypesDataview = new carto.dataview.Category(activitiesDatasetForWidget, 'type', {
	limit: 100
});
var numberOfActivities = new carto.dataview.Formula(activityDataset, 'type', {
	operation: carto.operation.COUNT
});


// Activity listeners  // 
activityTypesDataview.on('dataChanged', function(newData) {
	var activityTypes = newData.categories.map(function(category) {
		return [category.name, category.value];
	}).sort(function(a, b) {
		return b[1] - a[1]
	});
	//console.log(activityTypes);
	refreshActivityTypesWidget(activityTypes);
});
numberOfActivities.on('dataChanged', function(newData) {
	refreshNumberOfActivitiesWidget(newData.result);
});
// End Activity listeners //  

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
        $('iframe').css('height', 'calc (45vh - 27px)');
    } else {
        $('#infoWidget').css('z-index', '');
        $('#tools').css('top', '0vh');
        $('#tools').css('padding-top', '20px');
        $('#tools').css('height', '100vh');
        $('#infoWidget').css('z-index', '0');
        $('iframe').css('height', '100vh');
    }
    

}

var refreshNumberOfActivitiesWidget = function(numActivities) {
	var widget = document.querySelector('#numActivityWidget');
	$("#activity-count-result").text(Math.floor(numActivities));
	console.log("Number = " + numActivities);
    numActivities == 1 ? $("#activity-count-tense").text("collector") : $("#activity-count-tense").text("collectors"); 
};

function refreshActivityTypesWidget(activityTypes) {
	//console.log(activityTypes);
	activityTypesChart.series[0].setData(activityTypes, true);
};

function runLayerQuery(search = null) {
    //console.log(sqlActivities);
    activityDataset.setQuery(sqlActivities);
    
	$('#keyword').val(''); //replace string in search box
	// build the various SQL statements joined by "AND"s
	if (regionSelectionList.length == 0){ // && $('.Type_switch:checked').length != $('.Type_switch').length) {
		var sql = sqlActivities1;
		// Type
 		if ($('.Type_switch:checked').length != $('.Type_switch').length) { 
			if (sql.includes("WHERE")) {
				sql = sql + buildTypeQuery();
			} else {
				sql = sql + " WHERE " + buildTypeQuery();
			}
		}  

		// RPKI 
		if (RPKIval > -1) {
			if (sql.includes("WHERE")) {
				sql = sql + " AND rpki = " + RPKIval; // if there is a where already, add an AND
			} else {
	            sql = sql + " WHERE rpki = " + RPKIval; // If there are only date filters add a WHERE
			}
		}

		if (BMPval > -1) {
			if (sql.includes("WHERE")) {
				sql = sql + " AND bmp = " + BMPval; // if there is a where already, add an AND
			} else {
	            sql = sql + " WHERE bmp = " + BMPval; // If there are only date filters add a WHERE
			}
		}

		if (IPval > -1) {
			if(IPval == 4){
				if (sql.includes("WHERE")) {
					sql = sql + " AND NOT ipv6 LIKE '%:%'"; // if there is a where already, add an AND
				} else {
		            sql = sql + " WHERE NOT ipv6 LIKE '%:%'"; // If there are only date filters add a WHERE
				}
			}else if(IPval == 6){
				if (sql.includes("WHERE")) {
					sql = sql + " AND ipv6 LIKE '%:%'"; // if there is a where already, add an AND
				} else {
		            sql = sql + " WHERE ipv6 LIKE '%:%'"; // If there are only date filters add a WHERE
				}
			}
			
		} 

		// scamper
		if (ScamperVal > -1) {
			if (sql.includes("WHERE")) {
				sql = sql + " AND scamper = " + ScamperVal; // if there is a where already, add an AND
			} else {
	            sql = sql + " WHERE scamper = " + ScamperVal; // If there are only date filters add a WHERE
			}
		}

		// // Type
		// if ($('.Type_switch:checked').length != $('.Type_switch').length) {
		// 	console.log("all checked")
		// 	// if (sql.includes("WHERE")) {
		// 	// 	sql = sql + " AND type = '" + TypeVal +"'"; // if there is a where already, add an AND
		// 	// } else {
		// 		//add a WHERE
		// 		sql = sql + " WHERE "
		// 		for (i = 0; i < $('.Type_switch:checked').length; i++) {
	 //  				$("#Type_switch_"+i).is(":checked")

		//             sql = sql + "type = '" + $("#Type_switch_"+i).val() +" AND '"; // If there are only date filters 
		// 		 } 
		// 		 // remove the extra trailing "AND"
		// 		 sql.slice(0, -5);
		// }

        
	} else {
		var sql = sqlActivities1 + " WHERE ";
		if (regionSelectionList.length > 0 && typeSelectionList.length == 0) {
			sql = sql + buildRegionQuery();
			sql = sql;
		} else if (regionSelectionList.length == 0 && $('.Type_switch:checked').length != $('.Type_switch').length) {
			sql = sql + buildTypeQuery();
			sql = sql;
		} else if (regionSelectionList.length > 0 && $('.Type_switch:checked').length != $('.Type_switch').length) {
			sql = sql + buildRegionQuery() + " AND " + buildTypeQuery();
		}
        // checking all of the radio buttons
        if (RPKIval > -1 ) sql = sql + " AND rpki = " + RPKIval; 
        if (BMPval > -1 ) sql = sql + " AND bmp = " + BMPval;
        if (ScamperVal > -1 ) sql = sql + " AND bmp = " + ScamperVal;
        if (IPval == 6) sql = sql + " AND ipv6 LIKE '%:%'";
        if (IPval == 4) sql = sql + " AND NOT ipv6 LIKE '%:%'";

	}
    


	// if there are start and end dates to date into account:
	if (calStartDate != null || calEndDate != null) {
		if (sql.includes("WHERE")) {
			sql = sql + " AND " + buildTimeQuery(); // if there is a where already, add an AND
		} else {
			
            sql = sql + " WHERE " + buildTimeQuery(); // If there are only date filters add a WHERE
		}
		// console.log(sql);
	}
	if (search != null) {
		keyword = search;
		if ((calStartDate == null || calEndDate == null) && (regionSelectionList.length == 0 && typeSelectionList.length == 0)) {
			var sql = sql + " WHERE upper(name) LIKE '%" + keyword.toUpperCase() +"%' OR ipv4 LIKE '%" + keyword +"%' OR ipv6 LIKE '%" + keyword +"%'"; // search uses wild card on a single field
		} else {
			var sql = sql + " AND (name LIKE '%" + keyword +"%' OR ipv4 LIKE '%" + keyword +"%' OR ipv6 LIKE '%" + keyword +"%')"; // search uses wild card on a single field
		}
//		console.log(sql);

		var queryStart = "SELECT ST_Extent(the_geom) FROM  nsrc_activities_calendar_events";
		var queryEnd = sql.substring(sql.indexOf("WHERE")); // cut everything up to where from the query
		var queryExtent = ") SELECT ST_Extent(the_geom) FROM x"
		var query = queryStart + queryEnd //+ queryExtent;
		var input = document.getElementById("keyword");
		input.addEventListener("keyup", function(event) {
			if (event.keyCode === 13) {
				event.preventDefault();
				document.getElementById("searchButton").onclick();
			}
		});
	}
	sql += 'ORDER BY num_peers DESC'
	console.log(sql);
	activityDataset.setQuery(sql + sqlActivities2);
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

// sql = sql + " WHERE "
// 				for (i = 0; i < $('.Type_switch:checked').length; i++) {
// 	  				$("#Type_switch_"+i).is(":checked")

// 		            sql = sql + "type = '" + $("#Type_switch_"+i).val() +" AND '"; // If there are only date filters 
// 				 } 
// 				 // remove the extra trailing "AND"
// 				 sql.slice(0, -5);

	if ($('.Type_switch:checked').length == 0){
		var sql = "(type != ";
			for (i = 0; i < $('.Type_switch').length; i++) {
					sql = sql +"'" + $("#Type_switch_"+i).val() + "' AND type != ";
					// sql = sql + " OR type = '" + $("#Type_switch_"+i).val() + "'";
			}
			//remove the extra trailing " AND"
	 		sql = sql.slice(0, -12);
	} else {
		// build the type SQL statements joined by "OR"s
		var sql = "(type = ";
			for (i = 0; i < $('.Type_switch').length; i++) {
				if ($("#Type_switch_"+i).is(":checked")){
					sql = sql +"'" + $("#Type_switch_"+i).val() + "' OR type = ";
					// sql = sql + " OR type = '" + $("#Type_switch_"+i).val() + "'";
				}
			}
			//remove the extra trailing " OR"
	 		sql = sql.slice(0, -11);
	}
	return sql + ") ";

}
var calStartDate = null;
var calEndDate = null;


// TIME handlers //
function buildTimeQuery() {
	var sql = "";
	if (calStartDate != null && calEndDate != null) {
		var thisStartDate = "DATE'" + calStartDate + "'";
		console.log(thisStartDate);
		var thisEndDate = "DATE'" + calEndDate + "'";
		var sql = " installed >" + thisStartDate + " AND installed < " + thisEndDate;
		activityDataset.setQuery(sqlActivities);
	} else if (calStartDate != null) {
		var thisStartDate = "DATE'" + calStartDate + "'";
		var sql = " installed >" + thisStartDate;
	} else if (calEndDate != null) {
		var thisEndDate = "DATE'" + calEndDate + "'";
		var sql = " installed <" + thisEndDate;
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
//TypeVal = '-1' replaced with checkboxes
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
function updateTypeValue(){
    // TypeVal = document.getElementById("Type_switch").elements["Type_switch"].value;
    // console.log(document.getElementById("Type_switch").elements["Type_switch"].value);
    // now taken care of inside runLayerQuery
    runLayerQuery();
}

// END Collector type HANDLERS


//functionSet

// trying to have pan button over the world an regions. no avail.
stateBorderLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

stateLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

regionsLabelLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

regionsLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

countryBoundLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

countryBorderLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

oceanLayer.bind('featureOver', function(layer) {
	$('#map').css('cursor', 'all-scroll');
});

//  Second client that doesn't refresh, just for base layers
// Add all the layers to the client in the desired order
//client2.addLayers([stateBorderLayer, regionsLayer, oceanLayer, stateLayer, countryBoundLayer, countryBorderLayer, ianaPV_IV4Layer, regionsLabelLayer]);
//client2.addLayers([stateBorderLayer, regionsLayer, oceanLayer, stateLayer, countryBoundLayer, countryBorderLayer, regionsLabelLayer, activityLayerGrey]);
client2.addLayers([stateBorderLayer, regionsLayer, oceanLayer, stateLayer, countryBoundLayer, countryBorderLayer, regionsLabelLayer, activityLayerGrey]);

//    showCities(); // check if cities should be visible or not
showRegionsF(); // check if regions should be visible or not
// Group all the layers on the client as tiles and add them to the map object. 
//    var baseLayers = client2.getLeafletLayer(); // get it as a leaflet layer
//       note:  noWrap requires Carto.js 4.0.9 (?)
var baseLayers = client2.getLeafletLayer({
	noWrap: true, // be sure to match client bounds
	bounds: [
		[-90, -180],
		[90, 180]
	]
}); // get it as a leaflet layer without wrap 
baseLayers.addTo(map); // add it to the map
//console.log(actLayer); //look at the content.  
// add the activity layer to the client and add to map
client.addLayer(activityLayer);
client.getLeafletLayer({
	noWrap: true, // be sure to match client2 bounds
	bounds: [
		[-90, -180],
		[90, 180]
	]
}).addTo(map);

// Add dataviews for highcharts queries to client
// client.addDataview(activityTypesDataview); // removed widget
client.addDataview(numberOfActivities);
//    client.addDataview(activityBycountry);
client.addDataview(regionsDataview);
client.addDataview(numberOfRegions);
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

// set initial total number of collectors
// $("#activity-count-total").text.numberOfActivities.result;
// console.log(numberOfActivities.result)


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