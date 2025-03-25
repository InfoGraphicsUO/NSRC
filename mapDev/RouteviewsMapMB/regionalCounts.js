var seriesOptions = [],
  seriesCounter = 0,   // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  names = ['AFRINICV4','AFRINICV6','APNICV4','APNICV6','ARINV4','ARINV6','LACNICV4','LACNICV6','RIPEV4','RIPEV6','OTHER'];

var chartCreated = false
var regionArray = {
  "AFRINICV4": [],
  "AFRINICV6": [],
  "APNICV4": [],
  "APNICV6": [],
  "ARINV4": [],
  "ARINV6": [],
  "LACNICV4": [],
  "LACNICV6": [],
  "RIPEV4": [],
  "RIPEV6": [],
  "OTHER": [],
}
var datapathNSRC = 'https://archive.routeviews.org/mapdata'
var expectedCollectorCount = 0;
var currentCollectorCount = 0;

var collectorList={}
collectorList[0] = {
        "id":0,
        "name": "All collectors",
        "label": "All collectors",
        'data_IPV6': [],
        'data_IPV4': []
  }


Highcharts.setOptions({
    colors: ['#C3ACBA', '#866178', '#bbb794', '#6f6b47', '#8AC9C1', '#3b7f77', '#EFD492', '#d9a320', '#F9CCA8', '#ef7819', '#777'],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart")
  Highcharts.stockChart('container', {

    rangeSelector: {
      selected: 4 ,
      buttons: [{
            type: 'month',
            count: 1,
            text: '1m'
        }, {
            type: 'month',
            count: 3,
            text: '3m'
        }, {
            type: 'month',
            count: 6,
            text: '6m'
        },{
            type: 'year',
            count: 1,
            text: '1y'
        }, {
            type: 'all',
            text: 'All'
        }]
    },

    yAxis: {
//      labels: {
//        formatter: function () {
//          return (this.value > 0 ? ' + ' : '') + this.value + '%';
//        }
//      },
      title: {
            enabled: true,
            text: 'Peer count'
            },
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
//        compare: 'value',
        showInNavigator: true
      }
    },
    legend: {
        enabled: true,
        align: 'right',
//        backgroundColor: '#FCFFC5',
//        borderColor: 'black',
//        borderWidth: 2,
       layout: 'vertical',
       verticalAlign: 'middle',
       itemStyle: {
            fontFamily: 'Montserrat'
        }
//        y: 100,
//        shadow: true
    },

    tooltip: {
      pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
      valueDecimals: 0,
      split: true
    },

    series: seriesOptions
  });
}

//console.log('regionsData', regionsData)  // "regionsData" loaded from data/regionsArray.json 

// this is the old success function
// function success(data) {
//   var name = this.url.match(/(afrinicv4|afrinicv6|apnicv4|apnicv6|arinv4|arinv6|lacnicv4|lacnicv6|ripev4|ripev6|other)/)[0].toUpperCase();
//   var i = names.indexOf(name);
//   console.log(data, name, i)
//   seriesOptions[i] = {
//     name: name,
//     data: data
//     //data: regionsData[name] // "regionsData" loaded from data/regionsArray.json 
//   };  
//   seriesCounter += 1;
//   if (seriesCounter === names.length) {
//     createChart();
//   }
// }

// var regionNames = ['AFRINICV4', 'AFRINICV6', 'APNICV4', 'APNICV6', 'ARINV4', 'ARINV6', 'LACNICV4', 'LACNICV6', 'RIPEV4', 'RIPEV6', 'OTHER']

function success(thisCall, key, ipv, data) {
  console.log("loaded")
  // console.log('data:', data)
  // console.log(key + " ipv: " + ipv)

  var region =  collectorList[key]['rir_region']
  // console.log('region:', region)
  collectorList[key]["data_IPV"+ipv] = data;
  
  if(region == 'RIPE NCC'){
      region = 'RIPE'
  }

  if(ipv == 6){
      // console.log('merging on ipv 6')
      regionArray[region+'V6'] = sumData(regionArray[region+'V6'], collectorList[key]['data_IPV6'] ) 
  }
  if(ipv == 4){
      // console.log('merging on ipv 4')
      regionArray[region+'V4'] = sumData(regionArray[region+'V4'], collectorList[key]['data_IPV4'] ) 
  }

    // var name = this.url.match(/(afrinicv4|afrinicv6|apnicv4|apnicv6|arinv4|arinv6|lacnicv4|lacnicv6|ripev4|ripev6|other)/)[0].toUpperCase();
    // var i = names.indexOf(name);
    // console.log(data, name, i)
    // seriesOptions[i] = {
    //   name: name,
    //   data: data
    //   //data: regionsData[name] // "regionsData" loaded from data/regionsArray.json 
    // };  
    // seriesCounter += 1;
    // if (seriesCounter === names.length) {
    //   createChart();
    // }

if ( chartCreated === false  && (currentCollectorCount >= (expectedCollectorCount*2))) { 
  console.log("Time to draw the chart")
  chartCreated = true;

  for(var i=0; i < 11; i++){
    // console.log(i)
    var regionData = regionArray[names[i]].slice(1,)
  
    seriesOptions[i] = {
      name: names[i],
      data: regionData,
      // data: regionArray[names[i]]
    };  

  }
  // check if all values have been loaded and total calculated
  createChart(); // draw chart if everything has now returned
}


}


// Getting region data from a server

// path for data. path is relative if on pages (""), path is absolute for dev ()
// var devPath = "";
// if (window.location.href.includes("mapDev")|| window.location.href.includes("/dev/")){ devPath = "https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/"} // absolute path to data on dev server
// else { devPath = "https://pages.uoregon.edu/infographics/NSRC/RouteviewsMap/"} // absolute path to data on production server

// console.log (window.location.href)

// var datapathIGL = "https://pages.uoregon.edu/infographics/NSRC/RouteviewsMap/data"

// // load graph data onto chart.
// for(var i=0; i < 11; i++) {
//       Highcharts.getJSON(
//         // e.g. datapathIGL+'data/afrinicv4-c.json'
//         // e.g. 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/afrinicv4-c.json'
//         datapathIGL+'/' + names[i].toLowerCase() + '-c.json',
//         success
//       );
// };


// merges two arrays by summing identical keys
function sumData(a, b){
  // this below code is taken from: https://leetcode.com/problems/merge-two-2d-arrays-by-summing-values/solutions/3205601/javascript-2570-merge-two-2d-arrays-by-summing-values/

  let o = new Map(a);
  for (let [i, v] of b) {
      o.set(i, (o.get(i) || 0) + v);
  }
  return [...o].sort((a, b) => a[0] - b[0]);
}

function successCollectorList(data){
  // add downloaded data to list
//    console.log(data)
//    collectorList = data;
  
//    // add 0's to list
//    collectorList[99] = {
//        "id":"99",
//        "name": "All collectors",
//        "label": "All collectors"
//  }
  
  // data = data.slice(0,5) // for debug, just use first 5 collectors

  expectedCollectorCount = data.length -1; // how many collectors were listed in the CSV
  console.log(data)


  $.each(data, function(key, value){
//      console.log(value.id) 
//      console.log(value.name) 
    collectorList[value.id] = value     
    // listitems += '<option value=' + value.id + '>' + value.label + '</option>';
  //console.log(value.name )

  });
  
  // $("#collectorListSelect").append(listitems);    
  // // sort the select options (for efficiency, could/should sort during the initial loop)
  // var my_options = $("#collectorListSelect option");
  // var selected = $("collectorListSelect").text();

  // my_options.sort(function(a,b) {
  //     if (a.text > b.text) return 1;
  //     if (a.text < b.text) return -1;
  //     return 0
  // })

  // $("#collectorListSelect").empty().append( my_options );
  // $("#collectorListSelect").val(selected);
  // $('#collectorListSelect').val(0); // set to first value
  
  $('#loaderText').html((data.length -1)*2); // set to first value

  // end sort
  
  loadData();
  // sumData();
}

Papa.parse('https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector.csv', {
	download: true,
    header: true,
    dynamicTyping: true,
	complete: function(results) {
//		console.log(results);
        successCollectorList(results.data)
	}
    
});

function loadData(){
  // gets the data associated with each collector that has been identified
  $.each(collectorList, function(key, value){
  //    listitems += '<option value=' + key + '>' + value.label + '</option>';
  //    console.log(value.name )
  //});


  // If pulling in all from a different location than the rest
//             // build URL strings
//             if (key == "0"){
//                 // note: "ALL" is not currently written to NSRC server, so we are using an old file that IGL is hosting
//                 var ipv4Str = datapathIGL + '/collectors/collector_all_ipv4_peer_count-c.json';
//                 var ipv6Str = datapathIGL + '/collectors/collector_all_ipv6_peer_count-c.json';
//             } else {     
//                 var ipv4Str = datapathNSRC + '/collector_'+key+'_ipv4_peer_count-c.json';
//                 var ipv6Str = datapathNSRC + '/collector_'+key+'_ipv6_peer_count-c.json';
// //                var ipv4Str = datapathIGL + '/collectors/collector_'+key+'_ipv4_peer_count-c.json';
// //                var ipv6Str = datapathIGL + '/collectors/collector_'+key+'_ipv6_peer_count-c.json';
//             }


      // just pull in URLs> 0
          // build URL strings
          if (key == "0"){
              return; // breaks out of the $.each
          } else {     
              var ipv4Str = datapathNSRC + '/collector_'+key+'_ipv4_peer_count-c.json';
              var ipv6Str = datapathNSRC + '/collector_'+key+'_ipv6_peer_count-c.json';
              // console.log(this)
//                var ipv4Str = datapathIGL + '/collectors/collector_'+key+'_ipv4_peer_count-c.json';
//                var ipv6Str = datapathIGL + '/collectors/collector_'+key+'_ipv6_peer_count-c.json';
          }

          // gets data from URL strings:
              //  Highcharts.getJSON(ipv6Str,success); // note" replace getJSON with ajax to allow error handling
              $.ajax({
                  url: ipv6Str,
                  type: "GET",
  //                'Content-Type': 'text/plain',
                  dataType: "json",
                  keyValue: key,
                  //data : {username : "demo"},
                  success: function (data) {
                         currentCollectorCount++; // URL worked
                         $('#loaderText').html((expectedCollectorCount*2) - currentCollectorCount); // set loading expectation
                         success(this,key,6,data); //this request details, JSON data key, IPV, ajax response data
                      //    var name = 'array'+key+'_ipv6'
                      //    arrayContainerIPV6[name] = data
                     },
                  error:function(error){
                      currentCollectorCount++; // URL didn't work, but we tired. 
                      $('#loaderText').html((expectedCollectorCount*2) - currentCollectorCount); // set loading expectation
                      console.log("Data for collector " + key +" IPV6 not available.")
  //                    console.error(error);
                  },
                  cache: false
              });

              // Highcharts.getJSON(ipv4Str,success); // note" replace getJSON with ajax to allow error handling
               $.ajax({
                  url: ipv4Str,
                  type: "GET",
  //                'Content-Type': 'text/plain',
                  dataType: "json",
                  //data : {username : "demo"},
                  success: function (data) {
                         currentCollectorCount++; // URL worked
                         $('#loaderText').html((expectedCollectorCount*2) - currentCollectorCount); // set loading expectation
                         $('#loaderText').html((expectedCollectorCount*2)- currentCollectorCount); // set loading expectation
                         success(this,key,4,data); //this request details, JSON data key, IPV, ajax response data
                      //    var name = 'array'+key+'_ipv4'
                      //    arrayContainerIPV4[name] = data
                     },
                  error:function(error){
                      currentCollectorCount++; // URL didn't work, but we tired. 
                      console.log("Data for collector " + key +" IPV4 not available.")
  //                    console.error(error);
                  },
                  cache: false
              });
      });
//        console.log('here')
}

