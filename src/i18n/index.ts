import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { loadLanguage } from '../lib/storage'

export const resources = {
  en: {
    translation: {
      app: {
        name: 'Intersection Signal Lab',
        shortName: 'Signal Lab',
        description: 'Explore signal timing across three-, four-, and five-way intersections.'
      },
      topology: {
        label: 'Intersection',
        'three-way': '3-way',
        'four-way': '4-way',
        'five-way': '5-way'
      },
      movement: {
        left: 'Left turn',
        through: 'Through',
        right: 'Right turn'
      },
      lamp: {
        red: 'Red',
        yellow: 'Yellow',
        green: 'Green'
      },
      phase: {
        heading: 'Current phase',
        'through-right': 'Through + right',
        left: 'Protected left',
        turns: 'Protected turns',
        green: 'Go',
        yellow: 'Clear',
        'all-red': 'All red',
        entrance: 'Entrance {{id}}',
        entrances: 'Entrances {{ids}}',
        remaining: '{{seconds}}s remaining'
      },
      controls: {
        playback: 'Playback',
        play: 'Play simulation',
        pause: 'Pause simulation',
        next: 'Next phase',
        reset: 'Reset simulation',
        speed: 'Playback speed',
        countdown: 'Countdown display',
        always: 'Always',
        'last-ten': 'Last 10s',
        hidden: 'Hidden',
        timing: 'Signal timing',
        throughGreenSeconds: 'Through + right green',
        leftGreenSeconds: 'Protected left green',
        yellowSeconds: 'Yellow interval',
        allRedSeconds: 'All-red interval',
        seconds: 'seconds',
        restore: 'Restore defaults'
      },
      status: {
        running: 'Running',
        paused: 'Paused',
        cycle: 'Cycle {{current}} / {{total}}s',
        educational: 'Educational model · protected, conflict-free phases'
      },
      language: {
        label: 'Language',
        en: 'English',
        'zh-CN': '简体中文'
      },
      accessibility: {
        scene: '{{kind}} intersection signal simulation',
        signal: 'Entrance {{arm}}, {{movement}}: {{state}}, {{seconds}} seconds',
        entrance: 'Entrance {{id}}'
      }
    }
  },
  'zh-CN': {
    translation: {
      app: {
        name: '路口信号实验室',
        shortName: '信号实验室',
        description: '探索三岔、十字和五叉路口的交通信号配时。'
      },
      topology: {
        label: '路口类型',
        'three-way': '三岔',
        'four-way': '十字',
        'five-way': '五叉'
      },
      movement: {
        left: '左转',
        through: '直行',
        right: '右转'
      },
      lamp: {
        red: '红灯',
        yellow: '黄灯',
        green: '绿灯'
      },
      phase: {
        heading: '当前相位',
        'through-right': '直行 + 右转',
        left: '保护左转',
        turns: '支路保护转向',
        green: '放行',
        yellow: '清空',
        'all-red': '全红',
        entrance: '{{id}} 入口',
        entrances: '{{ids}} 入口',
        remaining: '剩余 {{seconds}} 秒'
      },
      controls: {
        playback: '播放控制',
        play: '播放仿真',
        pause: '暂停仿真',
        next: '下一相位',
        reset: '重置仿真',
        speed: '播放速度',
        countdown: '倒计时显示',
        always: '始终显示',
        'last-ten': '最后 10 秒',
        hidden: '隐藏',
        timing: '信号配时',
        throughGreenSeconds: '直行 + 右转绿灯',
        leftGreenSeconds: '保护左转绿灯',
        yellowSeconds: '黄灯间隔',
        allRedSeconds: '全红间隔',
        seconds: '秒',
        restore: '恢复默认值'
      },
      status: {
        running: '运行中',
        paused: '已暂停',
        cycle: '周期 {{current}} / {{total}} 秒',
        educational: '教学模型 · 保护式无冲突相位'
      },
      language: {
        label: '语言',
        en: 'English',
        'zh-CN': '简体中文'
      },
      accessibility: {
        scene: '{{kind}}路口信号仿真',
        signal: '{{arm}} 入口{{movement}}：{{state}}，{{seconds}} 秒',
        entrance: '{{id}} 入口'
      }
    }
  }
} as const

void i18n.use(initReactI18next).init({
  resources,
  lng: loadLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }
})

export default i18n
