import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'
import { App } from './App'

test.each([
  ['/', '혼나소 혼자인 나를 소개합니다.'],
  ['/lobby', '대기실'],
  ['/stage', '무대'],
  ['/results', '결과'],
  ['/solo', '혼자 체험'],
  ['/admin', '방송 진행실'],
  ['/missing', '페이지를 찾을 수 없어요'],
])('renders %s', (path, title) => {
  const html = renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  const heading = /<h1[^>]*>(.*?)<\/h1>/.exec(html)?.[1]?.replace(/<[^>]*>/g, '')
  expect(heading).toBe(title)
})
