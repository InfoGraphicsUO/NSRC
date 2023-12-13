var seriesOptions = [],
  seriesCounter = 0,   // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  names = ['AFRINICV4','AFRINICV6','APNICV4','APNICV6','ARINV4','ARINV6','LACNICV4','LACNICV6','RIPEV4','RIPEV6','OTHER'];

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

function success(data) {
//  console.log("loaded")
 var name='';
 console.log(this.url)

 switch (this.url) {
  case 'https://drive.google.com/uc?export=download&id=1TG_qZPZkAEPWnH2ICK3D0DIbsh08Ef0h':
    name = "afrinicv4".toUpperCase();
    i = 0;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1QMIIDxpf93L2UdlLZXvx48cPnoVK0VvI':
    name = 'afrinicv6'.toUpperCase();
    i = 1;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1GfdojCY3RMRrAl8yl8jzmnKt7y2eVClk':
    name = 'apnicv4'.toUpperCase();
    i = 2;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1YUy3jJs2ejs8WZARF2grWzLCv_oS6X13':
    name = 'apnicv6'.toUpperCase();
    i = 3;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1zTIZvtp4AInEjMW4WghvYYe4Z8APnR52':
    name = 'arinv4'.toUpperCase();
    i = 4;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=13y_u7Q8gQB1FDmv0xeMezropopIjDzmT':
    name = 'arinv6'.toUpperCase();
    i = 5;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=10pBecANm3d01neHkzjmB3rV-d1nylI0e':
    name = 'lacnicv4'.toUpperCase();
    i = 6;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1Fq-CnHNZkCgr_A6UiJdBygxm2wolbXB2':
    name = 'lacnicv6'.toUpperCase();
    i = 7
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1aLDsz3MtVJ1Qkb9sVMVCl4rHKK_-7rTj':
    name = 'ripev4'.toUpperCase();
    i = 8;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1Dn6S1lyfAu5MoHyTsKM8esOeqdbNWx81':
    name = 'ripev6'.toUpperCase();
    i = 9;
    seriesCounter += 1;
    break;
  case 'https://drive.google.com/uc?export=download&id=1t2HgOprXckPyIpQNq4x9GzjMZIAdk-Nm':
    name = 'other'.toUpperCase();
    i = 10;
    seriesCounter += 1;
    break;
  default:
    name = this.url.match(/(afrinicv4|afrinicv6|apnicv4|apnicv6|arinv4|arinv6|lacnicv4|lacnicv6|ripev4|ripev6|other)/)[0].toUpperCase();
    var i = names.indexOf(name);
 }
 
  seriesOptions[i] = {
    name: name,
    data: data
  };

//  console.log(name)


  
//  console.log(seriesCounter)

  if (seriesCounter === names.length) {
    createChart();
  }
}

// path for data. path is relative if on pages (""), path is absolute for dev ()
var devPath = "";
if (window.location.href.includes("mapDev")|| window.location.href.includes("/dev/")){ devPath = "https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/"} // absolute path to data on dev server
else { devPath = "https://pages.uoregon.edu/infographics/NSRC/RouteviewsMap/"} // absolute path to data on production server

console.log (window.location.href)

// load graph data onto chart.
for i=0 < 11 {
      Highcharts.getJSON(
        // e.g. datapathIGL+'data/afrinicv4-c.json'
        // e.g. 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/afrinicv4-c.json'
        datapathIGL+'/' + names[i] + '-c.json',
        success
      );
 }

Highcharts.getJSON(
  //devPath+'data/afrinicv4-c.json',
  'https://drive.google.com/uc?export=download&id=1TG_qZPZkAEPWnH2ICK3D0DIbsh08Ef0h',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1QMIIDxpf93L2UdlLZXvx48cPnoVK0VvI',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1GfdojCY3RMRrAl8yl8jzmnKt7y2eVClk',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1YUy3jJs2ejs8WZARF2grWzLCv_oS6X13',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1zTIZvtp4AInEjMW4WghvYYe4Z8APnR52',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=13y_u7Q8gQB1FDmv0xeMezropopIjDzmT',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=10pBecANm3d01neHkzjmB3rV-d1nylI0e',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1Fq-CnHNZkCgr_A6UiJdBygxm2wolbXB2',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1aLDsz3MtVJ1Qkb9sVMVCl4rHKK_-7rTj',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1Dn6S1lyfAu5MoHyTsKM8esOeqdbNWx81',
  success
);
Highcharts.getJSON(
  'https://drive.google.com/uc?export=download&id=1t2HgOprXckPyIpQNq4x9GzjMZIAdk-Nm',
  success
);
