//  get title of parent HTML to set specfic label positions
var docTitle = document.title;
// var mapSpecificCSS = setPage(docTitle);

function initializeMap(map){

    map.on('load', function (){
        // Set the cursor to pointer when the map is loaded
        map.getCanvas().style.cursor = 'pointer';

        map.addControl(new mapboxgl.AttributionControl({
            customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '            
        }));

        // setup for hover
        var hoveredPolygonISO = null;

        //handle a hover
        map.on('mousemove', 'ne-10m-admin-0-countries_fill', (e) => {
            if (e.features.length > 0) {
                // console.log(hoveredPolygonISO)
                // console.log(e.features[0].properties["ISO_A2"]);

                if (hoveredPolygonISO != e.features[0].properties["ISO_A2"]) {
                    hoveredPolygonISO = e.features[0].properties["ISO_A2"];
                
                    console.log(e.features[0].properties["ISO_A2"]);
                    // console.log(hoveredPolygonISO);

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

