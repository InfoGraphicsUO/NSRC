var seriesOptions = [],
  seriesCounter = 0,
  names = ['COLLECTOR_ALL_IPV6_PEER_COUNT'];

var collcterChart;

Highcharts.setOptions({
//    colors: ['#C3ACBA', '#866178', '#bbb794', '#6f6b47', '#8AC9C1', '#3b7f77', '#EFD492', '#d9a320', '#F9CCA8', '#ef7819', '#777'],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart");
  collcterChart = new Highcharts.stockChart('container', {

    rangeSelector: {
      selected: 4
    },

    yAxis: {
//      labels: {
//        formatter: function () {
//          return (this.value > 0 ? ' + ' : '') + this.value + '%';
//        }
//      },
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
       verticalAlign: 'middle'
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

function success(data) {
//  console.log("loaded")
    var name = this.url.match(/(collector_all_ipv6_peer_count)/)[0].toUpperCase();
  var i = names.indexOf(name);
  seriesOptions[i] = {
    name: name,
    data: data
  };

//  console.log(name)

  // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  seriesCounter += 1;
//  console.log(seriesCounter)

  if (seriesCounter === names.length) {
    createChart();
  }
    
}
console.log("hi");
// the button action
function changeData() {
    console.log("click");
    collcterChart.series[0].update({name:"new"});
    collcterChart.series[0].setData([[1349049600000,9],
                            [1349136000000,9],
                            [1349222400000,9],
                            [1349308800000,10],
                            [1349395200000,10],
                            [1349481600000,10],
                            [1349568000000,10],
                            [1349654400000,10],
                            [1349740800000,10],
                            [1349827200000,10],
                            [1349913600000,10],
                            [1350000000000,10],
                            [1350086400000,10],
                            [1350172800000,10],
                            [1350259200000,10],
                            [1350345600000,10],
                            [1350432000000,10],
                            [1350518400000,10],
                            [1350604800000,10],
                            [1350691200000,10],
                            [1350777600000,10],
                            [1350864000000,10],
                            [1350950400000,10],
                            [1351036800000,10],
                            [1351123200000,10],
                            [1351209600000,10],
                            [1351296000000,10],
                            [1351382400000,10],
                            [1351468800000,10],
                            [1351555200000,10],
                            [1351641600000,10],
                            [1351728000000,27],
                            [1351814400000,39],
                            [1351900800000,39],
                            [1351987200000,39],
                            [1352073600000,39],
                            [1352160000000,39],
                            [1352246400000,39],
                            [1352332800000,39],
                            [1352419200000,39],
                            [1352505600000,40],
                            [1352592001000,40],
                            [1352678400000,40],
                            [1352764800000,40],
                            [1352851200000,40],
                            [1352937600000,40],
                            [1353024000000,40]]);
    collcterChart.redraw();
}


// ** Load data ** //
//console.log("1!")
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector_all_ipv6_peer_count-c.json',
  success
);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/afrinicv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/apnicv4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/apnicv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/arinv4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/arinv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/ripev4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/ripev6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/lacnicv4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/lacnicv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/other-c.json',
//  success
//);
