import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Paths from '../src/screens/Paths.jsx'
import Path from '../src/screens/Path.jsx'
import My from '../src/screens/My.jsx'
import Join from '../src/screens/Join.jsx'
import { saveAnswers } from '../src/logic/answers.js'
import { getLang, setLang } from '../src/i18n/index.js'
import { saveApplication, removeApplication } from '../src/logic/application.js'
const lang = getLang()
const render = (component, params={}) => renderToStaticMarkup(createElement(component,{params})).replaceAll('\u00a0',' ')
beforeEach(()=>{
  const store = new Map()
  vi.stubGlobal('window',{location:{hash:'#/paths'}})
  vi.stubGlobal('localStorage',{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)})
  setLang('kk')
})
afterEach(()=>{setLang(lang);vi.unstubAllGlobals()})
describe('Проверка совместной копии #60 + #64 + #65 и main',()=>{
  it.each(['nurse','programmer','teacher','welder'])('в Э4 у %s видна вакансия, а аренда отмечена отдельно',id=>{
    const html=render(Path,{id})
    expect(html).toContain('enbek.kz, Қарағандыдағы бір бос жұмыс орны, 14.12.2026')
    expect(html).not.toContain('вакансии просмотрены вручную')
    expect(html).toContain('Үлгі деректер бар')
    expect(html).not.toContain('#/join/')
    setLang('ru')
    expect(render(Path,{id})).toContain('enbek.kz, одна вакансия в Караганде, 14.12.2026')
  })
  it('на Э3 у учителя и программиста есть источник, у медсестры — интервью',()=>{
    saveAnswers({likes:['teach','code'],where:'people',when:'after11'})
    const html=render(Paths)
    expect(html.match(/enbek\.kz/g)).toHaveLength(2)
    expect(html).not.toContain('вакансии просмотрены вручную')
    expect(html).toContain('Сұхбат')
    expect(html).not.toContain('нақты бос орындар емес')
  })
  it('оценка сварщика и зарплата из вакансии отличаются и подписаны',()=>{
    const html=render(Path,{id:'welder'})
    expect(html).toContain('200 000 – 220 000 ₸')
    expect(html).toContain('270 000 – 380 000 ₸')
    expect(html).toContain('12.12.2026 күнгі сұхбаттағы')
    expect(html).toContain('enbek.kz')
  })
  it('электромонтёр, запись, отметка об отправке, смена языка и локальная отмена',()=>{
    expect(render(Path,{id:'electrician'})).toContain('#/join/a1')
    const join=render(Join,{adultId:'a1'})
    expect(join.match(/type="checkbox"/g)).toHaveLength(6)
    expect(join).not.toContain('type="text"')
    const draft={code:'ABC23456',slotId:'demo-a1-s1',grade:'9',ids:['q1','q3']}
    expect(saveApplication(draft)).toBe(true)
    const html=render(My)
    expect(html).toContain('ABC23456')
    expect(html).toContain('17 желтоқсан')
    expect(html).toContain('entry.1376131992=q1%2Cq3')
    expect(html).not.toContain('entry.2101809663')
    expect(saveApplication({...draft,sent:true})).toBe(true)
    expect(render(My)).toContain('Мұғалімнің растауын күтіп тұр')
    setLang('ru')
    expect(render(My)).toContain('17 декабря')
    removeApplication()
    expect(render(My)).not.toContain('ABC23456')
  })
})
