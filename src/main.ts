// React and the game are only downloaded when someone opens the table.
document.getElementById('play')!.addEventListener('click', async () => {
  const { openGame } = await import('./game')
  openGame()
})
