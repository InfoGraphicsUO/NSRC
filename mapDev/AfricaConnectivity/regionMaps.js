    //  get title of parent HTML to set specfic label positions
    var docTitle = document.title;
    var mapSpecificCSS = setPage(docTitle);

    
    //region colors used for map labels (darker shades) 
    var regionLabelColors = ['#777', '#f8c398', '#f0a491', '#edce83', '#edce83', '#a09c57', '#8AC9C1', '#a09c57', 'transparent']
    
    
    // Regions colors for HighChart
    var regionsColors = ['#C3ACBA', '#b3ae81', '#8AC9C1', '#EFD492', '#F9CCA8', '#F4BDAF', '#68855C', '#B5CB9E', '#A06177']

    const  getRegionColor = {
      "Africa": '#BBB',//'#C3ACBA',
      "Asia/Australia/Pacific" : '#EEE',// '#bbb794',
      "North America" : '#8AC9C1' ,
      "Latin America/Caribbean islands": '#EFD492' ,
      "Europe" :'#EEE',// '#F9CCA8',
      "Middle East" : '#EEE'//'#f2b1a0'
    };




     //** BOUNDS **// 
     // bounds example: https://bl.ocks.org/ivanmalagon/4c6607df493cca652624e094568593ec  from https://gis.stackexchange.com/questions/274352/fitting-bounds-with-carto-js
     //note, need to hide credentials
     var apiKey= '43eda04c6cc5db688222b0aaa1f46f8dee6af2e9';//master //'Uz1nqPBWCQVSAD_NrX23Lw';
     var username= 'infographics';

    var client = new carto.Client({
      apiKey: apiKey,
      username: username
    });

    var client2 = new carto.Client({
      apiKey: apiKey,
      username: username
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png?{foo}', {
    foo: 'bar',
    attribution: 'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors, <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>'
}).addTo(map);

    var attr = L.control({position: 'bottomright'});
        attr.onAdd = function (map) {
        var div = L.DomUtil.create('attr', 'attr');

        div.innerHTML = '<a href="https://infographics.uoregon.edu/">UO InfoGraphics Lab, Department of Geography</a> | <a href="https://carto.com/developers/carto-js/v3/">CARTO.js</a> | <a href="https://leafletjs.com/">Leaflet</a>'

        return div;
    };

    var sqlRegions = `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, region, url FROM regions_dissolved`

    var sqlCountryBound =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, name, name_lng, iso_a2, region, country FROM country_bound`
    
    var sqlConnectivity =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator, country, aff_iso, cctld, country, dns_name, uucp, tcp_ip, fido, hascable, q1_2001 FROM africaconnectivity_july9_2021`
    
    var sqlOcean =  `SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030 ) as the_geom_webmercator FROM ne_50m_ocean`
    
        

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
   

    // connectivity layer
    var connectivityData = new carto.source.SQL(sqlConnectivity);

    var connectivityStyle = new  carto.style.CartoCSS(`
    #layer {
       polygon-fill: ramp([hascable], (#5F4690, transparent), ("X"), "=");
    }
    #layer::outline {
      line-width: 2;
      line-color: #FFFFFF;
      line-opacity: 0.75;
    }
    #layer::labels{
            text-name: [aff_iso];
            text-face-name: "Lato Bold";
            text-fill: white;
    }
`);

// carto.style.CartoCSS(`
//    #layer {
//       polygon-fill: ramp([q1_2001], (#5F4690, transparent), ("2001/1/1"), "=");
//    }
//    #layer::outline {
//      line-width: 2;
//      line-color: #FFFFFF;
//      line-opacity: 0.5;
//    }`);


    var connectivityLayer = new carto.layer.Layer(connectivityData, connectivityStyle);
    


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
        #layer::labels[region='Africa']{
        [zoom>=2]{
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
            text-avoid-edges: false;
            text-label-position-tolerance: 10;
            text-size:11;
            text-placements: "NE,SE,NW,SW,S,N,E,W";
            [zoom>=5]{
                      text-size:13;
                      text-line-spacing:-1;
                        
                    }
            [zoom>=6]{
                      text-line-spacing:-3;
                      text-size:13;
                    }

           [name="Canada"],[name="Mexico"],[name="United States of America"],[name="Russia"],[name="China"],[name="Australia"],[name="India"]{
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
                [zoom>4]{
                    text-dx: -3;
                    text-dy: 2;
                }
                [zoom>=5]{
                    text-dy: 16;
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
            [name="Suriname"]{
                text-placement-type: dummy;
                [zoom>=3]{
                    text-dy: -15;
                    text-dx: 1;
                }
            }
            [name="Haiti"]{
                text-placement-type: dummy;
                [zoom>=3]{
                    text-dx: -5;
                    text-dy: 0;
                }
            }
            [name="Dominican Rep."]{
                text-placement-type: dummy;
                [zoom>=3]{
                    text-dx: 0;
                    text-dy: 8;
                }
            }
            [name="Puerto Rico"]{
                text-placement-type: dummy;
                [zoom>=3]{
                    text-dx: 0;
                    text-dy: -4;
                }
            }
            [name="Nicaragua"]{
                text-placement-type: dummy;
                [zoom>=3]{
                    text-dx: 1;
                    text-dy: 0;
                }
            }
            [name="United Arab Emirates"]{
                text-placement-type: dummy;
                    text-dx: 0;
                    text-dy: 0.5;
            }
            [name="Honduras"]{
                    text-placement-type: dummy;
                    text-dx: 3;
                    text-dy: -1;
            }
            [name="Oman"]{
                    text-placement-type: dummy;
                    text-dx: 0;
                    text-dy: 15;
            }
            [name="Vietnam"]{
                    text-placement-type: dummy;
                    text-dx: 2;
                    text-dy: 2;

            }
            [name="Malaysia"]{
                    text-placement-type: dummy;
                    text-dx: -100;
                    text-dy: -5;

            }[name="Indonesia"]{
                    text-placement-type: dummy;
                    text-dx: 80;
                    text-dy: 0;

            }`+ mapSpecificCSS +
      `}}`
    );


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

    var countryBoundLayer = new carto.layer.Layer(countryBoundDataset, countryStyle, {
      featureClickColumns: ['iso_a2','country','region']
    });
    //open popup - note featureover is a carto.js function, not a leaflet function.
    countryBoundLayer.on('featureClicked', function(featureEvent) {
//        window.open('https://nsrc.org/db/lookup/country.php?ISO=' + featureEvent.data.iso_a2);
        
        console.log(featureEvent.data.iso_a2)
    });

//    var connectivityLayer = new carto.layer.Layer(connectivityDataset);

    var countryBorderLayer = new carto.layer.Layer(countryBoundDataset, countryBorder, {
      featureClickColumns: ['iso_a2','country','region']
    });
    //open popup - note featureover is a carto.js function, not a leaflet function.
    countryBorderLayer.on('featureClicked', function(featureEvent) {
        window.open('https://nsrc.org/db/lookup/country.php?ISO=' + featureEvent.data.iso_a2);
    });
    

    var countrySelected = new  carto.style.CartoCSS(`
        #layer::polygon {
             polygon-opacity: 0.2;
        }
     `);

    var s = false;
    var highlightID =  '-99';
    
    countryBorderLayer.on('featureOver', function(featureEvent) {
      if (highlightID != featureEvent.data.cartodb_id ){
        highlightID = featureEvent.data.cartodb_id;
        client.removeLayers(client.getLayers());
        var selected = new carto.source.SQL(`SELECT cartodb_id, the_geom, ST_Transform(the_geom_webmercator, 54030) as the_geom_webmercator FROM country_bound where cartodb_id = `+ featureEvent.data.cartodb_id)
        var selectedCountry = new carto.layer.Layer(selected, countrySelected);
        client.addLayer(selectedCountry);
        s = true;
      }
    });

     countryBorderLayer.on('featureOut', function(featureEvent) {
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
    // end region background layer  
    
    
    
      
    //  Second client that doesn't refresh, just for base layers
    // Add all the layers to the client in the desired order
    client2.addLayers([regionsLayer, oceanLayer, connectivityLayer ]);
 //, countryBoundLayer, countryBorderLayer]);

//    client2.addLayer(regionsLayer);

    
    // Group all the layers on the client as tiles and add them to the map object. 
    var baseLayers = client2.getLeafletLayer(); // get it as a leaflet layer
    

    
    function createRegionMap(lat,lng,zoom) { 
      map.setView([lat, lng], zoom); // uses a custom zoom control
    }

    function setPage(thisDoc){
        if (thisDoc == "North America Region"){
               console.log (thisDoc);
               return `[name="Canada"]{
                    text-placement-type: dummy;
                        text-dx: -33;
                        text-dy: 0;
                        text-size:13;
                }[name="United States of America"],[name="Mexico"]{
                    text-placement-type: dummy;
                        text-size:13;
                }
    
                [name="Saint Lucia"],[name="Barbados"],[name="France"]{
                    text-name: "";
                }`;
         } else if(thisDoc == "Europe Region") {
             return `[name="Russia"]{
                text-placement-type: dummy;
                    text-dx: -330;
                    text-dy: 25;
            }
            [name="Greenland"]{
                text-placement-type: dummy;
                    text-dx: 25;
                    text-dy: -10;
            }
            [name="Kazakhstan"]{
                text-placement-type: dummy;
                    text-dx: -85;
                    text-dy: -5;
            }
            [name="Algeria"]{
                text-placement-type: dummy;
                    text-dx: 0;
                    text-dy: -56;
            }
            [name="Turkmenistan"]{
                text-placement-type: dummy;
                    text-dx: -20;
                    text-dy: -4;
            }
            [name="Netherlands"]{
                text-placement-type: simple;
                    text-avoid-edges: true;
                    text-dx: 0;
                    text-dy: 0;
            }
            [name="Iraq"]{
                text-placement-type: dummy;
                    text-dx: -1;
                    text-dy: -7;
            }
            [name="Uzbekistan"]{
                text-placement-type: dummy;
                    text-dx: -45;
                    text-dy: -16;
            }
            [name="Iran"]{
                text-placement-type: dummy;
                    text-dx: -15;
                    text-dy: -14;
            }
            [name="Armenia"]{
                text-placement-type: dummy;
                    text-dx: -2;
                    text-dy: 0;
            }
            [name="Morocco"]{
                text-placement-type: dummy;
                    text-dx: 4;
                    text-dy: -30;
            }
            [name="Italy"]{
                text-placement-type: dummy;
                    text-dx: 15;
                    text-dy: 20;
            }`;
          } else if(thisDoc == "Middle East Region") {
            return `[name="Albania"],[name="Kosovo"],[name="Serbia"],[name="Hungary"],[name="Moldova"],[name="Macedonia"],[name="Central African Rep."],[name="Tajikistan"]{
                   text-name:"";
            }
            [name="Russia"]{
                text-placement-type: dummy;
                    text-character-spacing: 0;

                         text-line-spacing: 0;
                    text-dx:   -630;
                    text-dy: 384;
                }
            }
            [name="Pakistan"]{
                text-placement-type: dummy;
                [zoom>=2]{
                    text-dx: -71;
                    text-dy: 19;
                }
            }
            [name="Eritrea"]{
                text-placement-type: dummy;
                [zoom>=2]{
                    text-dx: 1;

                    text-dy: -50;
                }
            }

            [name="Afghanistan"]{
                text-placement-type: dummy;
                text-dx: -4;
                text-dy: 10;
            }[name="Azerbaijan"]{
                text-placement-type: dummy;
                text-dy: -3;
                text-dx: 1;
            }[name="Ethiopia"]{
                text-placement-type: dummy;
                text-dy: -65;
                text-dx: -2;
            }[name="Armenia"]{
                text-placement-type: dummy;
                text-dx: -1;
            }`;
          } else if(thisDoc == "Latin America Region") {
             return `[name="Cabo Verde"]{
                text-placement-type: dummy;
                    text-dx: -10;
                    text-dy: 0;
            }
            [name="Peru"]{
                text-placement-type: dummy;
                    text-dx:   -2;
                    text-dy: 0;
            }`;
          } else if(thisDoc == "Asia Region") {
             return `[name="Russia"]{
                text-placement-type: dummy;
                    text-dx: 75;
                    text-dy: 60;
            }
            [name="Azerbaijan"]{
                text-placement-type: dummy;
                text-dx: 1;
            }

            [name="Armenia"]{
                text-placement-type: dummy;
                text-dx: -15;
            }
            [name="Djibouti"]{
                 text-name:""
            }
            [name="Lebanon"]{
                 text-name:""
            },
            `;
         } else if(thisDoc == "Central America Region") {
             return `[name="Brazil"]{
                    text-placement-type: dummy;
                    text-dx: -120;
                    text-dy: -190;
                }
                [name="Mexico"]{
                    text-placement-type: dummy;
                    text-dx: 30;
                    text-dy: 105;
                }
                [name="Peru"]{
                    text-placement-type: dummy;
                    text-dx: -10;
                    text-dy: -110;
                } 
                [name="Dominican Rep."]{
                text-placement-type: dummy;
                    text-dx: 0;
                    text-dy: -1;
                }[name="Suriname"]{
                    [zoom>=3]{
                        text-placement-type: dummy;
                        text-dy: 2;
                        text-dx: 0;
                    }
            }[name="France"]{
                        text-placement-type: dummy;
                        text-name:"";

            }`;
         } else if(thisDoc == "Africa Region") {
             return `[name="Turkey"]{
                    text-placement-type: dummy;
                    text-dy: 9;
                }
                [name="Greece"]{
                    text-placement-type: dummy;
                    text-dy: 25;
                }
                [name="Spain"]{
                    text-placement-type: dummy;
                    text-dy: 24;
                }
                [name="Ghana"]{
                    text-placement-type: dummy;
                    text-dy: -9;
                }
                [name="Togo"]{
                    text-placement-type: dummy;
                    text-dy: 5;
                    text-dx: 0;
                }
                [name="Portugal"]{
                    text-placement-type: dummy;
                    text-dy: 16;
                    text-dx: -1;
                }
                [name="Nigeria"]{
                    text-placement-type: dummy;
                    text-dy: 100;
                    text-dx: -100;
                    
                }
                [name="France"]{
                    text-avoid-edges: true;
                }
                [name="Mauritius"]{
                    text-placement-type: dummy;
                    text-dx: -5;
                    text-dy: 20;
                }
                [name="Seychelles"]{
                    text-placement-type: dummy;
                    text-dx: -5;
                    text-dy: 8;
                }`;
         } else {
             return "";
         }
    }

    function setUUCP(){
        connectivityStyle.setContent(`
              #layer {
               polygon-fill: ramp([hascable], (#FF0000, transparent), ("X"), "=");
            }
        `);

    }

    function setFIDO(){
        connectivityStyle.setContent(`
              #layer {
               polygon-fill: ramp([hascable], (#00FF00, transparent), ("X"), "=");
            }
        `);

    }

    function setTCP(){
        connectivityStyle.setContent(`
              #layer {
               polygon-fill: ramp([hascable], (#0000FF, transparent), ("X"), "=");
            }
        `);

    }