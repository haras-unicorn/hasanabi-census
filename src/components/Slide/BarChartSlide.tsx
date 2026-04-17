import {createEffect, createSignal, JSX, onCleanup, onMount} from 'solid-js'
import {Bar} from 'solid-chartjs'
import {Chart, ChartData, Colors, Legend, LinearScale, Title, Tooltip} from 'chart.js'
import DataLabels from 'chartjs-plugin-datalabels'

import styles from './slide.module.scss'
import {horizontalBarChart, plugins, stackedBarChart} from './options'
import getStackedBarData from './getStackedBarData'
import {colorsHeight} from './colors'

export default function BarChartSlide({dataFile, title, note}: { dataFile: string, title: string, note?: string | JSX.Element }) {
  const [data, setData] = createSignal<ChartData>(null!)
  const [isMobile, setIsMobile] = createSignal(window.innerWidth < 1024)

  createEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024)
    window.addEventListener('resize', handleResize)
    onCleanup(() => window.removeEventListener('resize', handleResize))
  })

  onMount(() => {
    Chart.register(Title, Tooltip, Legend, Colors, DataLabels, LinearScale)
    // PogO hardcoded
    if (title === 'Height') {
      getStackedBarData(dataFile, title)
        .then(data => {
          let i = 0
          for (const dataset of data.datasets) {
            dataset.backgroundColor = colorsHeight[i++]
          }
          return data
        })
        .then(setData)
    } else {
      getStackedBarData(dataFile, title).then(setData)
    }
  })

  return <>
    <div class={styles.slide}>
      <h2>{title}</h2>
      {note && <p>{note}</p>}
      <Bar class={styles.chart}
           data={data()}
           options={isMobile() ? horizontalBarChart(title) : stackedBarChart(title)}
           plugins={plugins}
           height={window.innerHeight * .8 - 22 * 2}
           width={window.innerWidth * .6} />
    </div>
  </>
}
