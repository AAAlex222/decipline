import { defineConfig, type UserConfigExport } from '@tarojs/cli'
import { existsSync, readFileSync } from 'fs'
import * as path from 'path'

import devConfig from './dev'
import prodConfig from './prod'

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) {
    return
  }

  const raw = readFileSync(filePath, 'utf8')
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) {
      continue
    }

    const equalIndex = trimmed.indexOf('=')
    if (equalIndex <= 0) {
      continue
    }

    const key = trimmed.slice(0, equalIndex).trim()
    const value = trimmed.slice(equalIndex + 1).trim().replace(/^['"]|['"]$/g, '')

    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

// https://taro-docs.jd.com/docs/next/config#defineconfig-辅助函数
export default defineConfig<'vite'>(async (merge) => {
  const nodeEnv = process.env.NODE_ENV === 'development' ? 'development' : 'production'
  const envRoot = path.resolve(__dirname, '..')
  loadEnvFile(path.join(envRoot, '.env'))
  loadEnvFile(path.join(envRoot, `.env.${nodeEnv}`))

  const taroEnv = process.env.TARO_ENV
  const outputRoot = taroEnv === 'h5' ? 'dist-h5' : taroEnv === 'weapp' ? 'dist-weapp' : 'dist'

  const baseConfig: UserConfigExport<'vite'> = {
    projectName: 'miniapp',
    date: '2026-4-7',
    designWidth: 375,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2
    },
    sourceRoot: 'src',
    alias: {
      '@': path.resolve(__dirname, '../src'),
    },
    plugins: [
      "@tarojs/plugin-generator"
    ],
    defineConstants: {
      'process.env.TARO_APP_API_BASE_URL': JSON.stringify(process.env.TARO_APP_API_BASE_URL ?? ''),
      'process.env.TARO_APP_CLOUD_ENV': JSON.stringify(process.env.TARO_APP_CLOUD_ENV ?? ''),
      'process.env.TARO_APP_CLOUD_SERVICE': JSON.stringify(process.env.TARO_APP_CLOUD_SERVICE ?? ''),
      'process.env.TARO_APP_CLOUD_CONTAINER_BASE_PATH': JSON.stringify(process.env.TARO_APP_CLOUD_CONTAINER_BASE_PATH ?? ''),
    },
    copy: {
      patterns: [
      ],
      options: {
      }
    },
    framework: 'react',
    compiler: 'vite',
    outputRoot,
    mini: {
      postcss: {
        pxtransform: {
          enable: true,
          config: {

          }
        },
        cssModules: {
          enable: true,
          config: {
            namingPattern: 'module',
            generateScopedName: '[name]__[local]___[hash:base64:5]'
          }
        }
      },
    },
    h5: {
      publicPath: '/',
      staticDirectory: 'static',

      miniCssExtractPluginOption: {
        ignoreOrder: true,
        filename: 'css/[name].[hash].css',
        chunkFilename: 'css/[name].[chunkhash].css'
      },
      postcss: {
        autoprefixer: {
          enable: true,
          config: {}
        },
        cssModules: {
          enable: true,
          config: {
            namingPattern: 'module',
            generateScopedName: '[name]__[local]___[hash:base64:5]'
          }
        }
      },
    },
    rn: {
      appName: 'taroDemo',
      postcss: {
        cssModules: {
          enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
        }
      }
    }
  }


  if (process.env.NODE_ENV === 'development') {
    // 本地开发构建配置（不混淆压缩）
    return merge({}, baseConfig, devConfig)
  }
  // 生产构建配置（默认开启压缩混淆等）
  return merge({}, baseConfig, prodConfig)
})
