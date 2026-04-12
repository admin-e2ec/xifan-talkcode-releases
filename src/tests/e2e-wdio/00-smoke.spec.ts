describe('Smoke Test', () => {
  it('should launch Electron app', async () => {
    const title = await browser.getTitle();
    console.log('Window title:', title);

    // App should have launched and have a window
    const windowHandles = await browser.getWindowHandles();
    expect(windowHandles.length).toBeGreaterThan(0);
  });
});
