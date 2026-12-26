process.env.PLAYWRIGHT_BROWSERS_PATH ||= '0';
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

async function runChecks(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.setDefaultTimeout(20000);

  const checkWidth = async (selector) => {
    assert(
      await page.$eval(selector, (el) => el.scrollWidth <= el.clientWidth),
      selector + ' excedeu a largura',
    );
  };
  const click = (selector) => page.locator(selector).click();
  const checkText = async (selector, expected) => {
    assert.equal((await page.textContent(selector)).replace(/\s/g, ''), expected);
  };

  await page.goto(process.env.BASE_URL || 'http://127.0.0.1:8765/');
  await page.evaluate(() => document.fonts.ready);
  await checkWidth('html');

  // Navegação, busca sem acentos e combinação de filtros.
  if (width < 980) await click('.menu');
  await click('#nav a[href="#colecao"]');
  await click('.filters button:has-text("Romance")');
  assert.equal(await page.locator('.card').count(), 4);
  await page.fill('.finder input', 'inexistente');
  assert.equal(await page.locator('.card').count(), 0);
  await click('.empty button');
  await page.fill('.finder input', 'bale');
  assert.equal(await page.locator('.card').count(), 1);

  // A mensagem deve ser exibida como texto literal.
  await click('.card');
  await checkWidth('#product');
  await click('[value="Grande"]');
  await click('[value="Verde"]');
  await page.fill('#note', '<b>Exemplo</b> Feliz dia!');
  await checkText('#customize output', 'R$159,00');
  await click('#customize .primary');
  await checkWidth('#cart');
  await checkText('.entries p', '<b>Exemplo</b>Felizdia!');

  // Editar um presente preserva as quantidades e recalcula o total.
  await click('.plus');
  await checkText('#delivery output', 'R$318,00');
  await click('.edit');
  assert.equal(await page.inputValue('#note'), '<b>Exemplo</b> Feliz dia!');
  await click('[value="Clássico"]');
  await click('#customize .primary');
  await checkText('#delivery output', 'R$238,00');
  await click('.minus');
  await checkText('#delivery output', 'R$119,00');
  await click('#delivery .resume');
  await click('.feature');
  await click('#customize .primary');
  await checkText('#delivery output', 'R$298,00');
  await click('.entries article:nth-child(2) .remove');

  // Entrega simulada somente após a data mínima.
  assert.equal(await page.$eval('#date', (el) => el.checkValidity()), false);
  await page.fill('#date', '2000-01-01');
  assert.equal(await page.$eval('#date', (el) => el.checkValidity()), false);
  await click('#delivery .primary');
  await checkText('#delivery output', 'R$119,00');
  await page.fill('#date', await page.getAttribute('#date', 'min'));
  await click('#delivery .primary');
  await checkText('#cart-title', 'Simulaçãoconcluída');
  await checkText('#open-cart b', '0');
  await click('.finish button');
  await click('#open-cart');
  assert.match(await page.textContent('.finish p'), /vazia/);
  await page.keyboard.press('Escape');

  await page.evaluate(async () => {
    const images = [...document.querySelectorAll('img')];
    for (const image of images) image.loading = 'eager';
    await Promise.all(images.map((image) => image.decode()));
  });
  assert.deepEqual(errors, []);
  console.log(width, 'OK');
  await page.close();
}

async function main() {
  const browser = await chromium.connectOverCDP(process.env.CDP_URL || 'http://127.0.0.1:9224');
  try {
    for (const width of [390, 1440, 320, 768, 1024]) await runChecks(browser, width);
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
