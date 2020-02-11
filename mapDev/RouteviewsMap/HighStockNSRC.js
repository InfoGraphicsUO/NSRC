var seriesOptions = [],
  seriesCounter = 0,
  names = ['AFRINICV4','AFRINICV6'];

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart")
  Highcharts.stockChart('container', {

    rangeSelector: {
      selected: 4
    },

    yAxis: {
      labels: {
        formatter: function () {
          return (this.value > 0 ? ' + ' : '') + this.value + '%';
        }
      },
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
        compare: 'percent',
        showInNavigator: true
      }
    },

    tooltip: {
      pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
      valueDecimals: 2,
      split: true
    },

    series: seriesOptions
  });
}

function success(data) {
  console.log("loaded")
  var name = this.url.match(/(afrinicv4|afrinicv6)/)[0].toUpperCase();
  var i = names.indexOf(name);
  seriesOptions[i] = {
    name: name,
    data: data
  };

  console.log(name)

  // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  seriesCounter += 1;
  console.log(seriesCounter)

  if (seriesCounter === names.length) {
    createChart();
  }
}

console.log("1!")
Highcharts.getJSON(
  //'https://cdn.jsdelivr.net/gh/highcharts/highcharts@v7.0.0/samples/data/msft-c.json',
  //'data/msft-c.json',
  'https://pages.uoregon.edu/jmerson/DEV/NSRCStock/data/afrinicv4-c.json',
  success
);
Highcharts.getJSON(
  //'https://cdn.jsdelivr.net/gh/highcharts/highcharts@v7.0.0/samples/data/aapl-c.json',
  //'data/aapl-c.json',
  'https://pages.uoregon.edu/jmerson/DEV/NSRCStock/data/afrinicv6-c.json',
  success
);
// Highcharts.getJSON(
//   //'https://cdn.jsdelivr.net/gh/highcharts/highcharts@v7.0.0/samples/data/goog-c.json',
//  // 'data/goog-c.json',
//   'https://pages.uoregon.edu/jmerson/DEV/NSRCStock/data/goog-c.json',
//   success
// );
console.log("2!")