    //  get title of parent HTML to set specfic label positions
    // var docTitle = document.title;
    // var mapSpecificCSS = setPage(docTitle);

    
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
     var apiKey= 'Uz1nqPBWCQVSAD_NrX23Lw';
     var username= 'infographics';

    var client = new carto.Client({
      apiKey: 'Uz1nqPBWCQVSAD_NrX23Lw',
      username: 'infographics'
    });

    var client2 = new carto.Client({
      apiKey: '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9', //currently using defaut key CHANGE ME    add new key: rqIoF-2m7Ef7W1vysjuT8g
      username: 'infographics'
    });
 

    var attr = L.control({position: 'bottomright'});
        attr.onAdd = function (map) {
        var div = L.DomUtil.create('attr', 'attr');

        div.innerHTML = '<a href="https://infographics.uoregon.edu/">UO InfoGraphics Lab, Department of Geography</a> | <a href="https://carto.com/developers/carto-js/v3/">CARTO.js</a> | <a href="https://leafletjs.com/">Leaflet</a>'

        return div;
    };

    var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 3976 ) as the_geom_webmercator, region, url FROM regions_dissolved`

    var sqlCountryBound =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 3976 ) as the_geom_webmercator, sovereignt, name, name_lng, iso_a2, iso_a3, region, country, url FROM country_bound`
    
    var sqlOcean =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 3976 ) as the_geom_webmercator FROM ne_50m_ocean`

    var sqlIceSheets = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 3976 ) as the_geom_webmercator, name FROM ne_10m_antarctic_ice_shelves_polys`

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
   
    // background ice sheets
    var iceSheetData = new carto.source.SQL(sqlIceSheets);
    var iceSheetStyle = new carto.style.CartoCSS(`
        #layer {
            polygon-fill: #0080ff;
            polygon-opacity:0.3;
            }

        #layer::labels{
            [name= "Ross Ice Shelf"],[name= "Ronne Ice Shelf"],[name= "Shackleton Ice Shelf"]{
                text-name: [name];
                text-face-name: "Lato Italic";
                text-fill: #048;
                text-opacity: 1;
                text-size:10;
                text-wrap-width: 30;
                text-placement-type: dummy;
            }
            [name= "Ross Ice Shelf"]{
                    text-dx: 3;
            }
            [name= "Ronne Ice Shelf"]{
                    text-dy: -1;
            }
        }

    `);

    var iceSheetLayer = new carto.layer.Layer(iceSheetData, iceSheetStyle);
    //end ice sheets

    // country layer
    var countryBoundDataset = new carto.source.SQL(sqlCountryBound);
        countryStyle = new  carto.style.CartoCSS(`
        #layer::polygon {
            polygon-fill: transparent;
            line-color: white;
            line-opacity: 0.7;
            [zoom>=4]{
                line-width: 3;
            }
        }
        #layer::labels{
            text-name: [name];
            text-face-name: "Lato Bold";
            text-fill: #888;
            text-opacity: 1;
            text-allow-overlap: false;
            text-wrap-width: 30;
            text-wrap-before: true;
            text-placement: point;
            point-placement: interior;
            text-placement-type: simple;
            text-avoid-edges: false;
            text-label-position-tolerance: 10;
            text-size:15;
            text-placements: "NE,SE,NW,SW,S,N,E,W";
        }`
    );


//}`+mapSpecificCSS+
//     `}`
//    );


//Russia, Greenland, Italy label placement only needed on Europe.html
//Canada only need for na.html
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

    var countrySelected = new  carto.style.CartoCSS(`
        #layer::polygon {
             polygon-opacity: 0.2;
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


    var countrySelected = new  carto.style.CartoCSS(`
        #layer::polygon {
             polygon-opacity: 0.2;
        }
     `);

    var s = false;
    var highlightID =  '-99';
    
    countryBoundLayer.on('featureOver', function(featureEvent) {
      if (highlightID != featureEvent.data.cartodb_id ){
        highlightID = featureEvent.data.cartodb_id;
        client.removeLayers(client.getLayers());
        var selected = new carto.source.SQL(`SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 3976) as the_geom_webmercator FROM country_bound where cartodb_id = `+ featureEvent.data.cartodb_id)
        var selectedCountry = new carto.layer.Layer(selected, countrySelected);
        client.addLayer(selectedCountry);
        s = true;
      }
    });

     countryBoundLayer.on('featureOut', function(featureEvent) {
          if (s) {
             client.removeLayers(client.getLayers());
             s= false;
             highlightID = -99;
          }
         
          })
    
    //background regions
    var regionsDatasetForBoundaries = new carto.source.SQL(sqlRegions);
    var regionsStyle = new  carto.style.CartoCSS(`
        #layer::glow{ 
          line-join: round;
          line-cap: round;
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
            line-color:   #AAA;
            polygon-fill: #AAA;
        }

        
      `);

    var regionsLayer = new carto.layer.Layer(regionsDatasetForBoundaries, regionsStyle);
    // end region background layer  
    
    
    
      
    //  Second client that doesn't refresh, just for base layers
    // Add all the layers to the client in the desired order
    client2.addLayers([regionsLayer, oceanLayer, countryBoundLayer, countryBorderLayer, iceSheetLayer]);

//    client2.addLayer(regionsLayer);

    
    // Group all the layers on the client as tiles and add them to the map object. 
    var baseLayers = client2.getLeafletLayer(); // get it as a leaflet layer
    

    
    function createRegionMap(lat,lng,zoom) { 
      map.setView([lat, lng], zoom); // uses a custom zoom control
    }

    // function setPage(thisDoc){
    //     if (thisDoc == "North America Region"){
    //            console.log (thisDoc);
    //            return `[name="Canada"]{
    //                 text-placement-type: dummy;
    //                     text-dx: -33;
    //                     text-dy: 0;
    //                     text-size:13;
    //             }[name="United States of America"],[name="Mexico"]{
    //                 text-placement-type: dummy;
    //                     text-size:13;
    //             }
    
    //             [name="Saint Lucia"],[name="Barbados"],[name="France"]{
    //                 text-name: "";
    //             }`;
    //      } else {
    //          return "";
    //      }
    // }