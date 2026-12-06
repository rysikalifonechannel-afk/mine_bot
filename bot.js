const mineflayer = require('@wp2508/mineflayer')
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder')

const bot = mineflayer.createBot({
  host: process.env.MC_HOST,
  port: Number(process.env.MC_PORT),
  username: process.env.BOT_NAME || 'HelperBot',
  auth: 'offline',
  version: '26.3'
})

const OWNER = (process.env.OWNER_NAME || '').toLowerCase()

bot.loadPlugin(pathfinder)

bot.once('spawn', () => {
  const mcData = require('minecraft-data')(bot.version)
  bot.pathfinder.setMovements(new Movements(bot, mcData))
  bot.chat('Я подключился! Напиши, что мне сделать.')
  console.log('Бот успешно вошёл на сервер')
})

bot.on('chat', (username, message) => {
  if (username.toLowerCase() !== OWNER) return

  const text = message.toLowerCase().trim()
  const player = bot.players[username]?.entity

  // Остановиться
  if (/(стой|остановись|жди|замри)/i.test(text)) {
    bot.pathfinder.setGoal(null)
    bot.clearControlStates()
    bot.chat('Хорошо, остановился.')
    return
  }

  // Следовать за владельцем
  if (/(следуй|иди за мной|ходи за мной|следуй за мной)/i.test(text)) {
    if (!player) {
      bot.chat('Я пока не вижу тебя.')
      return
    }

    bot.pathfinder.setGoal(
      new goals.GoalFollow(player, 2),
      true
    )
    bot.chat('Следую за тобой.')
    return
  }

  // Подойти к владельцу
  if (/(подойди|иди ко мне|ко мне|приблизься)/i.test(text)) {
    if (!player) {
      bot.chat('Я пока не вижу тебя.')
      return
    }

    bot.pathfinder.setGoal(
      new goals.GoalNear(
        player.position.x,
        player.position.y,
        player.position.z,
        1
      )
    )
    bot.chat('Иду к тебе.')
    return
  }

  // Ответить на вопрос о возможностях
  if (/(что умеешь|что можешь|помощь)/i.test(text)) {
    bot.chat('Я умею следовать за тобой, подходить и останавливаться.')
    return
  }
})

bot.on('kicked', reason => {
  console.log('Бот был отключён:', reason)
})

bot.on('error', error => {
  console.log('Ошибка:', error.message)
})

bot.on('end', () => {
  console.log('Соединение с сервером завершено')
})
