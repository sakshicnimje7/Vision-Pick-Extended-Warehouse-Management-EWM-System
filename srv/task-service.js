const cds = require('@sap/cds')

function normalizeBinId(value) {
  if (!value) return ''

  const upper = String(value).trim().toUpperCase()
  const match = upper.match(/BIN-[A-Z0-9]+/)

  return match ? match[0] : upper
}

module.exports = (srv) => {
  const { Bins, Tasks, TaskHistory, Users } = srv.entities

  srv.on('getNextBestTask', async (req) => {
    const { currentBinId, userId } = req.data
    const normalizedBinId = normalizeBinId(currentBinId)
    if (!normalizedBinId) return null

    const tx = cds.transaction(req)

    const currentBin = await tx.run(
      SELECT.one.from(Bins)
        .columns('ID', 'zone')
        .where({ ID: normalizedBinId })
    )

    if (!currentBin) return null

    const zoneBins = await tx.run(
      SELECT.from(Bins)
        .columns('ID')
        .where({ zone: currentBin.zone })
    )

    const zoneBinIds = zoneBins.map((bin) => bin.ID)

    if (zoneBinIds.length > 0) {
      const taskInZone = await tx.run(
        SELECT.one.from(Tasks)
          .where({ status: 'OPEN', bin_ID: { in: zoneBinIds } })
          .orderBy('priority asc', 'createdAt asc')
      )

      if (taskInZone) {
        // Mark as IN_PROGRESS
        await tx.run(
          UPDATE(Tasks)
            .set({ status: 'IN_PROGRESS', startedAt: new Date().toISOString() })
            .where({ ID: taskInZone.ID })
        )
        return taskInZone
      }
    }

    const fallbackTask = await tx.run(
      SELECT.one.from(Tasks)
        .where({ status: 'OPEN' })
        .orderBy('priority asc', 'createdAt asc')
    )

    if (fallbackTask) {
      // Mark as IN_PROGRESS
      await tx.run(
        UPDATE(Tasks)
          .set({ status: 'IN_PROGRESS', startedAt: new Date().toISOString() })
          .where({ ID: fallbackTask.ID })
      )
    }

    return fallbackTask || null
  })

  srv.on('confirmPick', async (req) => {
    const { taskId, userId } = req.data
    if (!taskId) return false

    const tx = cds.transaction(req)

    // Get task details before updating
    const task = await tx.run(
      SELECT.one.from(Tasks).where({ ID: taskId })
    )

    if (!task) return false

    const completedAt = new Date().toISOString()
    const duration = task.startedAt 
      ? Math.floor((new Date(completedAt) - new Date(task.startedAt)) / 1000)
      : 0

    // Update task to COMPLETED
    const affectedRows = await tx.run(
      UPDATE(Tasks)
        .set({ 
          status: 'COMPLETED',
          completedAt: completedAt,
          completedBy: userId || 'DEMO_USER'
        })
        .where({ ID: taskId, status: { in: ['OPEN', 'IN_PROGRESS'] } })
    )

    // Add to history
    if (affectedRows > 0) {
      await tx.run(
        INSERT.into(TaskHistory).entries({
          ID: cds.utils.uuid(),
          taskID: taskId,
          bin_ID: task.bin_ID,
          taskType: task.taskType || 'PICK',
          product: task.product,
          sku: task.sku,
          quantity: task.quantity,
          uom: task.uom,
          completedBy: userId || 'DEMO_USER',
          completedAt: completedAt,
          duration: duration
        })
      )
    }

    return affectedRows > 0
  })

  srv.on('resetData', async (req) => {
    const tx = cds.transaction(req)
    await tx.run(
      UPDATE(Tasks)
        .set({ 
          status: 'OPEN',
          startedAt: null,
          completedAt: null,
          completedBy: null
        })
    )
    // Clear history
    await tx.run(DELETE.from(TaskHistory))
    return { message: 'All tasks reset to OPEN' }
  })

  srv.on('getDashboardMetrics', async (req) => {
    const { userId } = req.data
    const tx = cds.transaction(req)

    // Get today's date range
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayISO = today.toISOString()

    // Total tasks
    const allTasks = await tx.run(SELECT.from(Tasks))
    const totalTasks = allTasks.length

    // Completed today
    const completedToday = await tx.run(
      SELECT.from(TaskHistory)
        .where({ completedAt: { '>=': todayISO } })
    )

    // Open tasks
    const openTasks = await tx.run(
      SELECT.from(Tasks).where({ status: 'OPEN' })
    )

    // Average completion time
    const avgTime = completedToday.length > 0
      ? Math.floor(completedToday.reduce((sum, t) => sum + (t.duration || 0), 0) / completedToday.length)
      : 0

    // Tasks per hour (last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const recentTasks = await tx.run(
      SELECT.from(TaskHistory)
        .where({ completedAt: { '>=': oneHourAgo } })
    )

    return {
      totalTasks: totalTasks,
      completedToday: completedToday.length,
      openTasks: openTasks.length,
      avgCompletionTime: avgTime,
      tasksPerHour: recentTasks.length
    }
  })

  srv.on('loginUser', async (req) => {
    const { userId } = req.data
    if (!userId) return null

    const tx = cds.transaction(req)
    const user = await tx.run(
      SELECT.one.from(Users).where({ ID: userId })
    )

    return user || null
  })
}

