import { PropsWithChildren } from 'react'
import { useLaunch } from '@tarojs/taro'

import './app.scss'

function App({ children }: PropsWithChildren<any>) {
  useLaunch(() => {
    const cloudEnv = process.env.TARO_APP_CLOUD_ENV?.trim()
    const canInitCloud = typeof wx !== 'undefined' && typeof wx.cloud?.init === 'function'

    if (cloudEnv && canInitCloud) {
      wx.cloud.init({
        env: cloudEnv,
        traceUser: true,
      })
      console.log(`Decipline cloud initialized: ${cloudEnv}`)
    }

    console.log('Decipline app launched.')
  })

  return children
}

export default App
