// **  Adapted from  https://www.highcharts.com/stock/demo/compare **//
var chartCreated = false;
//inputList = ["ALL","1","2","3","4",..."33"];
var inputList = Array.from(Array(33).keys()).map(String);
inputList[0] = "ALL";
//urls = ["all","1","2","3","4",..."10"];
var urls = inputList.slice(); // url list (a copy of the inputlist, but with lowercase) regex needs one per input
urls[0] = "all";
var skipList = [31]

var seriesOptions =  [...Array(inputList.length)].map(e => Array(2)), // empty array 3x2. Need one pair per input.
  seriesCounter = [],
  names = [...Array(inputList.length)].map(e => Array(2)); // empty array 3x2. Need one pair per input.
var datapathNSRC = 'https://archive.routeviews.org/mapdata'

var collcterChart;

var GDriveIDs =
  {
    "1": {
      "GDriveID_IPV4_PeerCount": "1HSOix5MZcuQccFmtrBecyCv_YmeaPxAT",
      "GDriveID_IPV6_Peercount": "1-SWd_-l6cv4xHNBrzsp8zjVaIk6nDevz",
      "GDriveID_IPV4_RIBCount": "1sIauUqzb1T9MrEhqg7eWGTm-Tz2cQ6kj",
      "GDriveID_IPV6_RIBCount": "1YLkHwIkW5Tp4zvexquyBPhKg3UOyFyQp",
    },
    "2": {
      "GDriveID_IPV4_PeerCount": "1Gs_MrFHl_kSB9qly0xMEAaPjyrrpwqgS",
      "GDriveID_IPV6_Peercount": "192OpBzUTJ7S0H8V7GJPhOSuXw8TgxS4k",
      "GDriveID_IPV4_RIBCount": "1VvjnNhWW-UFQYTA-MpIYZhKDv0jyzKEA",
      "GDriveID_IPV6_RIBCount": "1qd3XcA3F-WUMhBl5WkC7rhz26iLyQ7Af"
    },
    "3": {
      "GDriveID_IPV4_PeerCount": "1bWAkPOLVzkr0rHqqld8Zv7XhvUsPsiVt",
      "GDriveID_IPV6_Peercount": "1QswenL1UcVK6uJAP_kJo5CDJQMfqKHNu",
      "GDriveID_IPV4_RIBCount": "15RhpeJJE8bMxPXkJi7S1VAW3YjMufeog",
      "GDriveID_IPV6_RIBCount": "1U87MwKSfELfASH9UW8ofqZiwSmrI7sE9"
    }
  }

// make names lists
//  EG
//names[0] = ['COLLECTOR_ALL_IPV6_RIB_COUNT','COLLECTOR_ALL_IPV4_RIB_Count'];
//names[1] = ['COLLECTOR_1_IPV6_RIB_COUNT','COLLECTOR_1_IPV4_RIB_COUNT'];
//names[2] = ['COLLECTOR_2_IPV6_RIB_COUNT','COLLECTOR_2_IPV4_RIB_COUNT'];
for (var i = 0; i < inputList.length; i++) {
//    console.log(inputList[i]);
    if (skipList.includes(i)) continue; // skip values in the skiplist (e.g. no collector 31)
    var str = ""; // start with an empty string
    names[i][0] = str.concat('COLLECTOR_',inputList[i],'_IPV6_RIB_COUNT');
    names[i][1] = str.concat('COLLECTOR_',inputList[i],'_IPV4_RIB_COUNT');
}


// make url lists regex for lading data from server
// EG 
//  "/(collector_all_ipv6_rib_count|COLLECTOR_ALL_IPV4_RIB_Count_count)/"
for (var i = 0; i < inputList.length; i++) {
   //console.log(inputList[i]);
    if (skipList.includes(i)) continue; // skip values in the skiplist (e.g. no collector 31)
   var str = ""; // start with an empty string
   var newString = str.concat('collector_',inputList[i].toLowerCase(),'_ipv6_rib_count|collector_',inputList[i].toLowerCase(),'_ipv4_rib_count');
   urls[i] = newString;
//   console.log(urls[i]);
}


//// make url lists for lading data from server
//// EG 
////  "/(collector_all_ipv6_rib_count|COLLECTOR_ALL_IPV4_RIB_Count_count)/"
//for (var i = 0; i < inputList.length; i++) {
//   //console.log(inputList[i]);
//    if (skipList.includes(i)) continue; // skip values in the skiplist (e.g. no collector 31)
//   var str = ""; // start with an empty string
//   var newString = str.concat('collector_',inputList[i].toLowerCase(),'_ipv6_rib_count|collector_',inputList[i].toLowerCase(),'_ipv4_rib_count');
//   urls[i] = newString;
//   console.log(urls[i]);
//}


//// do not need if loading from google drive?
// set series counters at 0
for (var i = 0; i < names.length; i++) {
    seriesCounter[i] = 0;
}


Highcharts.setOptions({
    colors: ['#c40233','#2437c6' ],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});


// function loadInitialData(){
//     console.log('loadInititalData()')
//     // var ipv4StrT = 'https://drive.google.com/uc?export=download&id='+GDriveIDs[1]["GDriveID_IPV4_RIBCount"];
//     // var ipv6StrT = 'https://drive.google.com/uc?export=download&id='+GDriveIDs[1]["GDriveID_IPV6_RIBCount"];
//     var ipv4StrT = datapathNSRC+'/collector_1_ipv4_rib_count-c.json';
//     var ipv6StrT = datapathNSRC+'/collector_1_ipv6_rib_count-c.json';
//     console.log(ipv4StrT, ipv6StrT)

//     //manually get initial data
//     Highcharts.getJSON(ipv6StrT,sucessInitialIPV6);
//     Highcharts.getJSON(ipv4StrT,sucessInitialIPV4);
    
// }


/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating RIB Count chart");
  $('#loaderText').html(''); // set loading expectation

  collcterChart = new Highcharts.stockChart('container', {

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
     labels: {
            align: 'right',
//        formatter: function () {
//          return (this.value > 0 ? ' + ' : '') + this.value + '%';
       },
      title: {
            enabled: true,
            text: 'Peer count'
            },
      allowDecimals: false,
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
        showInNavigator: true,
        lineWidth: 1.5,
        opacity: 0.8
      }
    },
    legend: {
        enabled: true,
         align: 'center',
        backgroundColor: 'rgba(245,245,245,1)',
//        backgroundColor: '#FF0',
//        borderColor: 'black',
//        borderWidth: 2,
       // layout: 'vertical',
       // verticalAlign: 'middle',
       reversed: true,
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

    series: seriesOptions[0]
  });
}

var expectedCollectorCount = seriesCounter.length * 2;
var currentCollectorCount = 0;
var allCollectorData = [
  {
    name: 'allIPV6',
    data: []
  },
  {
    name: 'allIPV4',
    data: []
  }
]


function success(data) {
//  console.log("loaded", currentCollectorCount)
    currentCollectorCount++

    // check each series
    for (var i = 0; i < urls.length; i++) {

        if (skipList.includes(i)) continue; // skip values in the skiplist (e.g. no collector 31)
//         console.log("this url is " + this.url);
        //  console.log(urls[i]);
        // console.log(i)
        
          thisRegEx = new RegExp(urls[i])
        //  console.log(thisRegEx);
//          var name = this.url.match(/(collector\_all\_ipv6\_peer\_count|collector\_all\_ipv4\_peer\_count)/)[0].toUpperCase();
          var match = this.url.match(thisRegEx)
//          console.log(match);
        
          if (match == null) continue; // no match move on
        
          var name = match[0].toUpperCase();
        //  console.log("name: " + name);
          var j = names[i].indexOf(name);
        //  console.log(j);
        
          var label =  name.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all) 
          label =  label.replace(/\PEER COUNT/g, '') // shorten the label (remove "PEER COUNT")
          label =  label.replace(/\COLLECTOR ALL/g, 'ALL COLLECTORS') // shorten the label (remove "PEER COUNT")
        //  console.log(label);
        //   console.log(data)
          seriesOptions[i][j] = {
            name: label, 
            data: data
          }

          // console.log(name)
          if(name.includes('IPV6')){
            allCollectorData[0].data = sumData(allCollectorData[0].data, seriesOptions[i][j].data)
          } else if (name.includes('IPV4')){
            allCollectorData[1].data = sumData(allCollectorData[1].data, seriesOptions[i][j].data)
          }

          // As we're loading the data asynchronously, we don't know what order it
          // will arrive. So we keep a counter and create the chart when all the data is loaded.
          seriesCounter[i] += 1;
          // console.log(seriesCounter.length)
          // console.log(expectedCollectorCount)
          if (currentCollectorCount == 58 && chartCreated === false) {
              // console.log('creating chart')
              console.log(allCollectorData)
              allCollectorData[0].data =  allCollectorData[0].data.slice(1,)
              allCollectorData[1].data =  allCollectorData[1].data.slice(1,)

              seriesOptions[0][0] = {
                name: 'ALL COLLECTORS IPV6',
                data: allCollectorData[0].data
              }
              seriesOptions[0][1] = {
                name: 'ALL COLLECTORS IPV4',
                data: allCollectorData[1].data
              }

              createChart();
              chartCreated = true;
          }

          if (name) break; // if we found a match, stop looking
        }
}

function sucessInitialIPV4(data){
    seriesOptions[1][0] = {
      name: "flix", 
      data: data
    }
    
    seriesCounter[1] += 1;
    if (seriesCounter[1] ==2) createChart();
}

function sucessInitialIPV6(data){
  console.log(data)
    seriesOptions[1][1] = {
        name: "flix", 
        data: data

      }
    seriesCounter[1] += 1;
    if (seriesCounter[1] ==2) createChart();
}

// merges two arrays by summing identical keys
function sumData(a, b){
  // this below code is taken from: https://leetcode.com/problems/merge-two-2d-arrays-by-summing-values/solutions/3205601/javascript-2570-merge-two-2d-arrays-by-summing-values/

  let o = new Map(a);
  for (let [i, v] of b) {
      o.set(i, (o.get(i) || 0) + v);
  }
  return [...o].sort((a, b) => a[0] - b[0]);
}


// function successGDrive(data) {
//   console.log("data loaded")
    
//     // check each series
//     for (var i = 0; i < names.length; i++) { // load 2 series of data
//         if (skipList.includes(i)) continue; // skip values in the skiplist (e.g. no collector 31)
// //         console.log("this url is " + this.url);
//          //console.log(urls[i]);
//         //console.log(this)
//         var match, name;
        
// //          thisRegEx = new RegExp(urls[i])
// //          console.log(thisRegEx);

// //          var name = this.url.match(/(collector\_all\_ipv6\_peer\_count|collector\_all\_ipv4\_peer\_count)/)[0].toUpperCase();
//          if (GDriveIDs[i]!= undefined){
//              if( GDriveIDs[i].GDriveID_IPV4_RIBCount == this.url  ){     
//                  match = "GDriveID_IPV4_RIBCount"
//                  name = "IPV4 RIB Count"
//              }else if(GDriveIDs[i] && GDriveIDs[i].GDriveID_IPV6_RIBCount == this.url  ){
//                  match = "GDriveID_IPV6_RIBCount"
//                  name = "IPV6 RIB Count"
//              } 
//          }else continue; // no match move on
        
// //          var name = 
// ////          console.log("name: " + name);
// //          var j = names[i].indexOf(name);
// ////          console.log(j);
// //        
// //          var label =  name.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all) 
// //          label =  label.replace(/\PEER COUNT/g, '') // shorten the label (remove "PEER COUNT")
// //          label =  label.replace(/\COLLECTOR ALL/g, 'ALL COLLECTORS') // shorten the label (remove "PEER COUNT")
// ////          console.log(label);

//           seriesOptions[i][j] = {
//             name: name, 
//             data: data

//           }
             
//           // As we're loading the data asynchronously, we don't know what order it
//           // will arrive. So we keep a counter and create the chart when all the data is loaded.
//           seriesCounter[i] += 1;
// //          console.log(seriesCounter[i])

//           if (seriesCounter[0] === names[i].length && chartCreated === false) {
//               createChart();
//               chartCreated = true;
//           }

// //          if (name) break; // if we found a match, stop looking
//         }
// }

function success1(data) {
//  console.log("loaded")
  var name = this.url.match(/(collector_1_ipv6_rib_count|collector_1_ipv4_rib_count)/)[0].toUpperCase();
  var label = name.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all)
  var i = names1.indexOf(name);
  seriesOptions1[i] = {
    name: label,
    data: data
  };
    
//  console.log("i:"+i)
//  console.log(seriesOptions1[i]["name"])

  // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  seriesCounter1 += 1;
//  console.log(seriesCounter1)

//  if (seriesCounter === namesAll.length) {
//    createChart();
//  }
}
var listitems = '<option value=0>ALL COLLECTORS</option>';

function successCollectorList(data){
  // add downloaded data to list
 console.log(data)
   collectorList = data;
    
//   $("#collectorList").append(listitems);    
  // Generate the options list using map
  let listitems = '<option value="0">ALL COLLECTORS</option>' + 
  Object.values(data).map(value => 
      `<option value="${value.id}">${value.label}</option>`
  ).join('');
    // Append options to the select element
  $("#collectorList").html(listitems);


  // sort the select options (for efficiency, could/should sort during the initial loop)
  var my_options = $("#collectorList option");
  var selected = $("collectorList").text();

  my_options.sort(function(a,b) {
      if (a.text > b.text) return 1;
      if (a.text < b.text) return -1;
      return 0
  })

  $("#collectorList").empty().append( my_options );
  $("#collectorList").val(selected);
  $('#collectorList').val(0); // set to first value
  
  $('#loaderText').html((data.length -1)*2); // set to first valu
  // end sort
  // sumData();
}

// loadInitialData();
Papa.parse('https://archive.routeviews.org/mapdata/collector.csv', {
	download: true,
    header: true,
    dynamicTyping: true,
	complete: function(results) {
        successCollectorList(results.data)
	}
    
});


// the list action
$("#collectorList").on('change', function(){
    console.log("redraw1");
    //alert('f')
    var selVal = $("#collectorList").val(); // value from picker e.g. 2
    var selLabel = $("#collectorList :selected").text().trim(); // label from picker e.g. "Chile"
    
//    // load data from google drive here
//    console.log("Big Data:", GDriveIDs[selVal])
//
//    var ipv4StrT = 'https://drive.google.com/uc?export=download&id='+GDriveIDs[selVal]["GDriveID_IPV4_RIBCount"];
//    var ipv6StrT = 'https://drive.google.com/uc?export=download&id='+GDriveIDs[selVal]["GDriveID_IPV6_RIBCount"];
//
//    console.log("testing ipv4", ipv4StrT)
//    console.log("testing ipv6", ipv6StrT)
//    
//    Highcharts.getJSON(ipv6StrT,successGDrive);
//    Highcharts.getJSON(ipv4StrT,successGDrive);
//    // end load data

    if (seriesOptions[selVal]!=undefined){
        collcterChart.series[0].update({name:seriesOptions[selVal][0]["name"]});
        collcterChart.series[0].setData(seriesOptions[selVal][0]["data"]);
        collcterChart.series[1].update({name:seriesOptions[selVal][1]["name"]});
        collcterChart.series[1].setData(seriesOptions[selVal][1]["data"]);
        collcterChart.redraw();
    } else {
        alert("Data for selected collector not available.")
    }
    collcterChart.redraw();
    console.log("redraw2");
       
    parent.runLayerQuery(selLabel) // trigger search on map - currently causes CORS error. TO FIX.
    parent.document.getElementById("keyword").value = selLabel; // set parent search value in search box
    
});

// ** Load data ** //  suggest don't load in advance
    for (var i = 0; i < inputList.length; i++) {
      // console.log(i)
      // $('#loaderText').html((expectedCollectorCount*2) - currentCollectorCount); // set loading expectation

        if (skipList.includes(i)) continue; // skip values in the skiplist (e.g. no collector 31)
        // var ipv4Str = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_'+inputList[i].toLowerCase()+'_ipv4_rib_count-c.json';
        // var ipv6Str = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_'+inputList[i].toLowerCase()+'_ipv6_rib_count-c.json';
        var ipv4Str = datapathNSRC+'/collector_'+inputList[i].toLowerCase()+'_ipv4_rib_count-c.json';
        var ipv6Str = datapathNSRC+'/collector_'+inputList[i].toLowerCase()+'_ipv6_rib_count-c.json';

        Highcharts.getJSON(ipv6Str,success);
        Highcharts.getJSON(ipv4Str,success);
        
    }

// ** Load gdrive data ** //  suggest don't load in advance
//
//    for (var i = 0; i <  Object.keys(GDriveIDs).length+1; i++) {
//        console.log("looking for" + i)
//        if(GDriveIDs[i]!=undefined){
//        var ipv4StrT = 'https://drive.google.com/uc?export=download&id='+GDriveIDs[i]["GDriveID_IPV4_RIBCount"];
//        var ipv6StrT = 'https://drive.google.com/uc?export=download&id='+GDriveIDs[i]["GDriveID_IPV6_RIBCount"];
//    
//        console.log("testing ipv4", ipv4StrT)
//        console.log("testing ipv6", ipv6StrT)
//        
//        Highcharts.getJSON(ipv6StrT,successGDrive);
//        Highcharts.getJSON(ipv4StrT,successGDrive);
//        }
//
//
//    }

//Script info select button
function selectInfo(){
    var min = collcterChart.xAxis[0].getExtremes().min;
    var max = collcterChart.xAxis[0].getExtremes().max;
    console.log("max: " + max)
    
    var listItem = document.getElementById("collectorList");
   console.log(collcterChart.series[0])
    var textListItem = listItem.options[listItem.selectedIndex].text;
    alert(textListItem + '\n' + Highcharts.dateFormat('%d-%m-%Y',min) +' to '+  Highcharts.dateFormat('%d-%m-%Y',max) );
}

