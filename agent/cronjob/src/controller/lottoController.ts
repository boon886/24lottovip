import { Lotto, type ILottoDoc } from '../models/lotto'
import TaskController from './taskController'

const tasks: Map<string, TaskController> = new Map()

export async function startAll() {
  const lottos = await Lotto.find()
  await Promise.all(lottos.map(start))
}

export async function stopAll() {
  tasks.forEach(task => task.stop())
}

export async function start(idOrLotto: string | ILottoDoc) {
  let id = ''
  let lotto: ILottoDoc | null = null
  if (typeof idOrLotto === 'string') {
    id = idOrLotto
    lotto = await Lotto.findById(idOrLotto)
    if (!lotto) return
  } else {
    id = idOrLotto.id
    lotto = idOrLotto
  }

  let task = tasks.get(id)
  if (!task) {
    task = new TaskController(lotto)
    tasks.set(id, task)
  }

  task.start()
}

export function stop(idOrLotto: string | ILottoDoc) {
  let id = ''
  if (typeof idOrLotto === 'string') {
    id = idOrLotto
  } else {
    id = idOrLotto.id
  }

  const task = tasks.get(id)
  if (!task) return
  task.stop()
}

export function remove(idOrLotto: string | ILottoDoc) {
  let id = ''
  if (typeof idOrLotto === 'string') {
    id = idOrLotto
  } else {
    id = idOrLotto.id
  }

  const task = tasks.get(id)
  if (!task) return
  if (task.isRunning)
    task.stop()

  tasks.delete(id)
}
