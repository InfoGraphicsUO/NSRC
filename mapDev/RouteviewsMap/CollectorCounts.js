// **  Adapted from  https://www.highcharts.com/stock/demo/compare **//
var chartCreated = false;

// TO DO: change to get dynamically
var collectorList = 
    {
  "0":{
    "name": "All collectors",
    "label": "All collectors"
  },
  "1": {
    "name": "route-views.flix",
    "label": "flix"
  },
  "2": {
    "name": "route-views.chile",
    "label": "chile"
  },
  "3": {
    "name": "route-views2",
    "label": "route-views2"
  },
  "4": {
    "name": "route-views3",
    "label": "route-views3"
  },
  "5": {
    "name": "route-views4",
    "label": "route-views4"
  },
  "6": {
    "name": "route-views6",
    "label": "route-views6"
  },
  "7": {
    "name": "route-views.saopaulo",
    "label": "saopaulo"
  },
  "8": {
    "name": "route-views2.saopaulo",
    "label": "saopaulo2"
  },
  "9": {
    "name": "route-views.rio",
    "label": "rio"
  },
  "10": {
    "name": "route-views.fortaleza",
    "label": "fortaleza"
  },
  "11": {
    "name": "route-views.amsix",
    "label": "amsix"
  },
  "12": {
    "name": "route-views.chicago",
    "label": "chicago"
  },
  "13": {
    "name": "route-views.eqix",
    "label": "eqix"
  },
  "14": {
    "name": "route-views.isc",
    "label": "isc"
  },
  "15": {
    "name": "route-views.jinx",
    "label": "jinx"
  },
  "16": {
    "name": "route-views.kixp",
    "label": "kixp"
  },
  "17": {
    "name": "route-views.linx",
    "label": "linx"
  },
  "18": {
    "name": "route-views.napafrica",
    "label": "napafrica"
  },
  "19": {
    "name": "route-views.nwax",
    "label": "nwax"
  },
  "20": {
    "name": "route-views.mwix",
    "label": "mwix"
  },
  "21": {
    "name": "route-views.perth",
    "label": "perth"
  },
  "22": {
    "name": "route-views.sfmix",
    "label": "sfmix"
  },
  "23": {
    "name": "route-views.sg",
    "label": "sg"
  },
  "24": {
    "name": "route-views.soxrs",
    "label": "soxrs"
  },
  "25": {
    "name": "route-views.sydney",
    "label": "sydney"
  },
  "26": {
    "name": "route-views.telxatl",
    "label": "telxatl"
  },
  "27": {
    "name": "route-views.wide",
    "label": "wide"
  },
  "28": {
    "name": "route-views.phoix",
    "label": "phoix"
  },
  "29": {
    "name": "route-views.gixa",
    "label": "gixa"
  },
  "30": {
    "name": "route-views",
    "label": "route-views"
  },
  "32": {
    "name": "route-views.gorex",
    "label": "gorex"
  },
  "33": {
    "name": "route-views.bdix",
    "label": "bdix"
  },
  "34": {
    "name": "route-views.bknix",
    "label": "bknix"
  },
  "35": {
    "name": "route-views.peru",
    "label": "peru"
  },
  "36": {
    "name": "route-views.siex",
    "label": "siex"
  },
  "37": {
    "name": "route-views.uaeix",
    "label": "uaeix"
  },
  "38": {
    "name": "route-views5",
    "label": "route-views5"
  },
  "39": {
    "name": "decix.jhb",
    "label": "decix.jhb"
  },
  "40": {
    "name": "pacwave.lax",
    "label": "pacwave.lax"
  },
  "41": {
    "name": "route-views.ny",
    "label": "ny"
  },
  "42": {
    "name": "pit.scl",
    "label": "pit.scl"
  }
}


var listitems = '';
$.each(collectorList, function(key, value){
    listitems += '<option value=' + key + '>' + value.label + '</option>';
    //console.log(value.name )
});
$("#collectorListSelect").append(listitems);

// sort the select options (for efficiency, could/should sort during  the initial loop)
var my_options = $("#collectorListSelect option");
var selected = $("collectorListSelect").text();

my_options.sort(function(a,b) {
    if (a.text > b.text) return 1;
    if (a.text < b.text) return -1;
    return 0
})

$("#collectorListSelect").empty().append( my_options );
$("#collectorListSelect").val(selected);
$('#collectorListSelect').val('0'); // set to first value

// end sort


//to do: remove
var seriesOptionsPeerCount = [[],[]]
//var seriesOptionsPeerCount =  [...Array(inputList.length)].map(e => Array(2)) // empty array, length x 2. Need one pair per input.
// As we're loading the data asynchronously, we don't know what order it
// will arrive. So we keep a counter and create the chart when all the data is loaded. 
// We need 2 series per name in the list to either succeed or fail
//  seriesCounter = [], // if keeping track as individuals
//  seriesCounter = 0, // if keeping track by counting
 
var collectorChart;


Highcharts.setOptions({
    colors: ['#c40233','#2437c6' ],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart");
  collectorChart = new Highcharts.stockChart('container', {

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
//        compare: 'value',
        showInNavigator: true,
        lineWidth: 1.5,
        opacity: 0.8
      }
    },
    legend: {
        enabled: true,
        // floating:true,
        align: 'center',
        backgroundColor: 'rgba(245,245,245,0.8)',
//        backgroundColor: '#FF0',
//        borderColor: 'black',
//        borderWidth: 2,
       // layout: 'proximal',
       // verticalAlign: 'top',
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

    series: seriesOptionsPeerCount[0]
  });
}

function success(thisCall, key, ipv, data) {
//    console.log("loaded")
    console.log(key + " ipv: " + ipv)
//    console.log("thisCall.url: " + thisCall.url)
//    console.log("data " + data);
 
    colNumber = ipv ==6 ? 0 : 1; // load data for ipv6 into col 0, and  ipv4 into col 1
//    console.log(colNumber);
    
//    seriesOptionsPeerCount[key][colNumber] = {
//                name: collectorList[key].label, 
//                data: data
//              }
    collectorList[key]["data_IPV"+ipv] = data;

  if ( chartCreated === false  && collectorList[0]["data_IPV4"]!= undefined &&  collectorList[0]["data_IPV6"]!= undefined) { 

      //TO DO: store initial data differently so the seriesOptionsPeerCount[] is not needed.
          seriesOptionsPeerCount[0][0] = {
               name: collectorList[0].label, 
               data:  collectorList[0]["data_IPV6"]
              }
          seriesOptionsPeerCount[0][1] = {
               name: collectorList[0].label, 
               data:  collectorList[0]["data_IPV4"]
              }

      chartCreated = true;
      createChart(); // draw chart if everything has now returned
  }

}

// the list action
$("#collectorListSelect").on('change', function(){
    console.log("redraw");
    var label = this.options[this.selectedIndex].text;  // collector name
    var key = this.options[this.selectedIndex].value; // collector ID
//    var selVal = $("#collectorList").val(); // selector value
    console.log("drawing " + label +" "+ key);
    
    
    data_IPV6 = collectorList[key]["data_IPV6"]
    data_IPV4 = collectorList[key]["data_IPV4"]
    
//    
//    if (seriesOptionsPeerCount[selVal]!=undefined){
        collectorChart.series[0].update({name:label+' IPV6'});
        collectorChart.series[0].setData(data_IPV6);
        collectorChart.series[1].update({name:label + ' IPV4'});
        collectorChart.series[1].setData(data_IPV4);
        collectorChart.redraw();
//    } else {
//        alert.log("Data for selected collector not available.")
//    }
    
    collectorChart.redraw();
  
    if(parent.exists){
        console.log("parent exists")
        // note "parent" sets off a CORS error on localhost, but works just fine hosted
        runLayerQuery(label) // trigger search on map
        document.getElementById("keyword").value = label; // set parent search value in search box
    } else {
        console.log("parent does not exist")
    }
});

// ** Load data ** //
$.each(collectorList, function(key, value){
//    listitems += '<option value=' + key + '>' + value.label + '</option>';
//    console.log(value.name )
//});
     
        // keep loading summary data (aka 'ALL')
        if (key == "0"){
            var ipv4Str = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_all_ipv4_peer_count-c.json';
            var ipv6Str = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_all_ipv6_peer_count-c.json';
        } else {     
            var ipv4Str = 'https://archive.routeviews.org/mapdata/collector_'+key+'_ipv4_peer_count-c.json';
            var ipv6Str = 'https://archive.routeviews.org/mapdata/collector_'+key+'_ipv6_peer_count-c.json';
        }

            //  Highcharts.getJSON(ipv6Str,success); // note" replace getJSON with ajax to allow error handling
            $.ajax({
                url: ipv6Str,
                type: "GET",
//                'Content-Type': 'text/plain',
                dataType: "json",
                keyValue: key,
                //data : {username : "demo"},
                success: function (data) {
                       success(this,key,6,data); //this request details, JSON data key, IPV, ajax response data
                   },
                error:function(error){
                    console.log("Data for collector " + key +" not available.")
                    console.error(error);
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
                       success(this,key,4,data); //this request details, JSON data key, IPV, ajax response data
                   },
                error:function(error){
                    console.log("Data for collector " + key +" not available.")
                    console.error(error);
                },
                cache: false
            });
        
    });


//Script info select button
function selectInfo(){
    var min = collectorChart.xAxis[0].getExtremes().min;
    var max = collectorChart.xAxis[0].getExtremes().max;
    
    var listItem = document.getElementById("collectorListSelect");
    var textListItem = listItem.options[listItem.selectedIndex].text;
    alert(Highcharts.dateFormat('%d-%m-%Y',min) +' to '+  Highcharts.dateFormat('%d-%m-%Y',max)+ '\xa0'+ textListItem);
}