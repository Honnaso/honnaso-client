import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'
import { App } from './App'

test.each([
  ['/', '혼나소'],
  ['/lobby', '대기·신청'],
  ['/stage', '무대'],
  ['/results', '결과'],
  ['/solo', '혼자 체험'],
  ['/admin', '운영'],
  ['/missing', '페이지를 찾을 수 없어요'],
])('renders %s', (path, title) => {
  const html = renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  expect(html).toMatch(new RegExp('<h1[^>]*>' + title + '</h1>'))
})
