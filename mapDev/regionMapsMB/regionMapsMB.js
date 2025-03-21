//  get title of parent HTML to set specfic label positions
var docTitle = document.title;
// var mapSpecificCSS = setPage(docTitle);

// colors
const regionColors = {
    "North America": "#8ac9c1",
    "Latin America/Caribbean islands": "#efd492",
    "Middle East": "#f2b1a0",
    "Eastern Europe": "#f9cca8",
    "Northern Europe": "#f9cca8",
    "Asia/Australia/Pacific": "#bbb794",
    "Northern Africa":"#c3acba",
    "Fallback": "#808080"
    // Add more regions here if needed
};


// Function to get the continent by country name
function getContinentByCountryName(countryName) {
    // Query features in the "ne-10m-admin-0-countries_fill" layer
    const features = map.queryRenderedFeatures({
        layers: ["ne-10m-admin-0-countries_fill"]
    });

    // Find the feature with the matching country name
    const matchingFeature = features.find(feature => feature.properties.NAME === countryName);

    return matchingFeature ? matchingFeature.properties.SUBREGION : null; // EDIT REGION HERE
}


function initializeMap(map){

    map.on('load', function (){
        // Set the cursor to pointer when the map is loaded
        map.getCanvas().style.cursor = 'pointer';

        map.addControl(new mapboxgl.AttributionControl({
            customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '   
        }));

/*         map.setPaintProperty("Region Borders Top", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]);
        map.setPaintProperty("Region Borders Mid", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]);
        map.setPaintProperty("Region Borders Bottom", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]);
        map.setPaintProperty("Region Borders", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]); */

/*    
        these don't work for what we wanted. keeping this here to remind me that it doesn't work, so i don't try it again

    map.setPaintProperty("Region Borders Top", 'line-cap', 'round'); 
        map.setPaintProperty("Region Borders Top", 'line-join', 'round'); 
        map.setPaintProperty("Region Borders Mid", 'line-cap', 'round'); 
        map.setPaintProperty("Region Borders Mid", 'line-join', 'round'); 
        map.setPaintProperty("Region Borders Bottom", 'line-cap', 'round'); 
        map.setPaintProperty("Region Borders Bottom", 'line-join', 'round'); 
        //map.setLayoutProperty("Region Borders", 'visibility', 'none');  */



        //russia and Kazakhstan labels to show up better
        var points = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [37.06, 58.66]  // Example: New York City
                    },
                    "properties": {
                        "label": "Russia"
                    }
                },
                
            ]
        };


        map.addSource('points', {
            'type': 'geojson',
            'data': points
        });

        // get colors from "Country Labels" layer in studio
        const labelCol = map.getLayer('Country Labels').paint["text-color"]
        const haloCol = map.getLayer('Country Labels').paint["text-halo-color"]
        const haloWidth = map.getLayer('Country Labels').paint["text-halo-width"]
        const countryLabelPaint =  map.getLayer('Country Labels').paint

        // Add a symbol layer to display labels
         map.addLayer({
            'id': 'points-layer',
            'type': 'symbol',
            'source': 'points',
            'layout': {  
                'text-field': ['get', 'label'],  
                'text-font': ['DIN Pro Medium', 'Arial Unicode MS Regular'],
                'text-size': 13.5,

                
                'text-halo-color': "#FFFFFF",
                'text-halo-width': 1.25  
                },
            'paint':countryLabelPaint
      
        }); 




// Set the paint property for the 'Country Labels' layer
map.setPaintProperty('Country Labels', 'text-color', [
    'match',
    ['get', 'name_en'], // Get the 'name_en' field dynamically
    ...map.queryRenderedFeatures({
        layers: ["Country Labels"] // Query 'Country Labels' layer
    }).flatMap(feature => {
        const countryName = feature.properties.name_en;
        const continent = getContinentByCountryName(countryName);
        return [countryName, regionColors[continent] || regionColors["Fallback"]];
    }),
    regionColors["Fallback"] // Default color
]);



        // setup for hover
        var hoveredPolygonISO = null;


        map.on('mousemove', 'Country Labels', (e) => {
            console.log(e.features[0].properties);
        })


        //handle a hover
        map.on('mousemove', 'ne-10m-admin-0-countries_fill', (e) => {
            if (e.features.length > 0) {
                console.log(hoveredPolygonISO)
                console.log(e.features[0].properties);

                if (hoveredPolygonISO != e.features[0].properties["ISO_A2"]) {
                    hoveredPolygonISO = e.features[0].properties["ISO_A2"];
        

                    map.setPaintProperty('ne-10m-admin-0-countries_fill', 'fill-color', [
                        'match',
                        ['get', "ISO_A2"],
                        hoveredPolygonISO, 'rgba(223, 223, 223, 0.5)',
                        /* other */ 'transparent'
                    ]);  
                    // console.log(hoveredPolygonISO)
                } 
            }else {
                console.log("empty")
            }
        });

        // handle mousing away from the country layer
        map.on('mouseout', 'ne-10m-admin-0-countries_fill', (e) => {
           // RESET COLORS!!
            map.setPaintProperty('ne-10m-admin-0-countries_fill', 'fill-color','transparent');  
        });

        // handle a click
        map.on('click','ne-10m-admin-0-countries_fill', (e) => {
           //console.log('https://nsrc.org/db/lookup/country.php?ISO=' + e.features[0].properties["ISO_A2"]);  // example URL to use in the map.on('click...) function
            const url = 'https://nsrc.org/db/lookup/country.php?ISO=' + e.features[0].properties["ISO_A2"];
            window.open(url, '_blank');
            // USE JS to tigger opening a new tab with the target URL above
            // See carto example.
    
        });
    });



};

