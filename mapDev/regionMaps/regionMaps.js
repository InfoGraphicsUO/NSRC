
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


     //** BOUNDS **// 
     // bounds example: https://bl.ocks.org/ivanmalagon/4c6607df493cca652624e094568593ec  from https://gis.stackexchange.com/questions/274352/fitting-bounds-with-carto-js
     //note, need to hide credentials
     var apiKey= '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9';
     var username= 'infographics';

    var client = new carto.Client({
      apiKey: '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9',
      username: 'infographics'
    });

    var client2 = new carto.Client({
      apiKey: '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9',
      username: 'infographics'
    });
      
    var client3 = new carto.Client({
      apiKey: '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9',
      username: 'infographics'
    });

    var attr = L.control({position: 'bottomright'});
        attr.onAdd = function (map) {
        var div = L.DomUtil.create('attr', 'attr');

        div.innerHTML = 'Interactive map created by <a href="https://infographics.uoregon.edu/">UO InfoGraphics Lab, Department of Geography</a> | <a href="https://carto.com/developers/carto-js/v3/">CARTO.js</a> | <a href="https://leafletjs.com/">Leaflet</a>'

        return div;
    };


   

          
    var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, region, url FROM regions_dissolved`
//    var sqlCountries =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, sovereignt, name, name_lng, map_color, iso_a2, iso_a3, region, country, url FROM nsrcregions`  // PRETTY SURE THIS IS NEVER USED? DELTE?
    var sqlCountryBound =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator, sovereignt, name, name_lng, map_color, iso_a2, iso_a3, region, country, url FROM country_bound`
    var sqlStateBound =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM ne_50m_admin_1_states`
    
    var sqlOcean =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM ne_50m_ocean`
    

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
      
      
    //  state layer 
    var stateData = new carto.source.SQL(sqlStateBound);
    var stateStyle = new  carto.style.CartoCSS(`
       #layer {
            polygon-fill: transparent;
            [zoom>=4]{
                line-width: 1.5;
                line-color: white;
                line-opacity: 0.4;
            }
        }
    `);
    var stateBorderStyle = new  carto.style.CartoCSS(`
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
    var countryStyle = new  carto.style.CartoCSS(`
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
            text-fill: ramp([region], (`+regionLabelColors+`), ("Africa", "Europe", "Middle East", "Central America and Caribbean", "South America","Oceania","North America","Asia","Antarctica"), "=");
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
            [zoom>=5]{
                      text-size:13;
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
    var countryBorder = new  carto.style.CartoCSS(`
        #layer::polygon {
            line-width: 1;
            polygon-fill: transparent;
            polygon-gamma: 1;
            line-color: transparent;
            line-opacity: 0.2;
            [zoom>=4]{
                line-width: 2;

            }
        }
     `);
    
    var countryBoundLayer = new carto.layer.Layer(countryBoundDataset, countryStyle, {
      featureClickColumns: ['iso_a2','country','url','region']
    });
    var countryBorderLayer = new carto.layer.Layer(countryBoundDataset, countryBorder);
    
    //open popup - note featureover is a carto.js function, not a leaflet function.
    countryBoundLayer.on('featureClicked', function(featureEvent) {
      window.open('https://nsrc.org/db/lookup/country.php?ISO=' + featureEvent.data.iso_a2);
    });

//    // can be used to color or report # of activities per countries. not currently being used.
//      var activityBycountry = new carto.dataview.Formula(activityDataset, 'country', {
//      operation: carto.operation.COUNT
//    });
//    //console.log(typeof activityBycountry);

    
      
    // End country layer   
      
    // Regions lablels

    
    //background regions
    var regionsDatasetForBoundaries = new carto.source.SQL(sqlRegions);
    var regionsLabelStyle = new  carto.style.CartoCSS(`
        #layer[region!="Central America and Caribbean"]{
            text-name: [region];
            text-face-name: "Lato Bold";
            text-transform: uppercase;
            text-character-spacing: 3;
            text-fill: ramp([region], (`+regionLabelColors+`), ("Africa", "Europe", "Middle East", "Central America and Caribbean", "South America","Oceania","North America","Asia","Antarctica"), "=");
            text-label-position-tolerance: 100;
            text-allow-overlap: false;
            text-wrap-width: 30;
            text-placement: point;
            text-placement-type: dummy;
            text-dy: -10;
            text-line-spacing:3;
           
          [zoom >= 4] {
            text-size: 17;
            text-placements: "NE,SE,NW,SW,S,N,E,W";
          }
          [zoom > 6] {
            text-placements: "NE,SE,NW,SW,S,N,E,W";
          }
          [region="Middle East"]{
             text-dy: 0;
             [zoom >= 3]{
                 text-dx: -2;
              }
            }
        }
        #layer[region="Oceania"] {
          text-dy: -30;
          text-dx: -20;
          [zoom > 2] {
            text-dy: -60;
            text-dx: -60;
          }
          [zoom > 3] {
            text-dy: -120;
            text-dx: -120;
          }
          [zoom > 4] {
            text-dy: -240;
            text-dx: -240;
          }
          [zoom > 5] {
            text-dy: -500;
            text-dx: -500;
          }
          [zoom > 6] {
            text-dy: -1000;
            text-dx: -1000;
          }
          [zoom > 7] {
            text-dy: -2000;
            text-dx: -2000;
          }
        }
     #layer[region="Europe"] {
          [zoom > 2] {
            text-dx: -40;
          }
          [zoom > 3] {
            text-dx: -100;
          }
          [zoom > 4] {
            text-dx: -240;
          }
        }
      `);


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
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }
            line-color: `+getRegionColor["Africa"]+`;
            polygon-fill: `+getRegionColor["Africa"]+`;
        }
        #layer::glow[region="Middle East"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }
            line-color: `+getRegionColor["Middle East"]+`;
            polygon-fill: `+getRegionColor["Middle East"]+`;
        }
        #layer::glow[region="Central America and Caribbean"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }         
            line-color: `+getRegionColor["Latin America/Caribbean islands"]+`;
            polygon-fill: `+getRegionColor["Latin America/Caribbean islands"]+`;
        }
        #layer::glow[region="South America"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }         
            line-color: `+getRegionColor["Latin America/Caribbean islands"]+`;
            polygon-fill: `+getRegionColor["Latin America/Caribbean islands"]+`;
        }
        #layer::glow[region="Oceania"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }         
            line-color: `+getRegionColor["Asia/Australia/Pacific"]+`;
            polygon-fill: `+getRegionColor["Asia/Australia/Pacific"]+`;
        }
        #layer::glow[region="North America"] {
          ::crop{
            polygon-opacity:0.3;
            line-width:5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }         
            line-color: `+getRegionColor["North America"]+`;
            polygon-fill: `+getRegionColor["North America"]+`;
        }
        #layer::glow[region="Asia"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }
            line-color: `+getRegionColor["Asia/Australia/Pacific"]+`;
            polygon-fill: `+getRegionColor["Asia/Australia/Pacific"]+`;
        }
        #layer::glow[region="Europe"] {
        ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
              comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }
            line-color: `+getRegionColor["Europe"]+`;
            polygon-fill: `+getRegionColor["Europe"]+`;
        }
        #layer::glow[region="Antarctica"] {
          ::crop{
            polygon-opacity:0.3;
            line-width: 5;
            line-opacity: 0.8;
            image-filters: agg-stack-blur(3,3);
            line-join: round;
            line-cap: round;
            comp-op: dst-in; // only show destination layer parts that intersect with this source layer
          }         
            line-color:   #FFF;
            polygon-fill: #FFF;
        }

        
      `);

    var regionsLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsStyle);
    var regionsLabelLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsLabelStyle);
    // end region background layer  
    
    
    
      
    //  Second client that doesn't refresh, just for base layers
    // Add all the layers to the client in the desired order
    client2.addLayers([stateBorderLayer, regionsLayer, oceanLayer, stateLayer, countryBoundLayer, countryBorderLayer, regionsLabelLayer]);

    
    // Group all the layers on the client as tiles and add them to the map object. 
    var baseLayers = client2.getLeafletLayer(); // get it as a leaflet layer
    

    
    function createRegionMap(lat,lng,zoom) { 
      map.setView([lat, lng], zoom); // uses a custom zoom control
    }
