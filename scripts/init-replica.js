const admin = db.getSiblingDB('admin')
try {
  const status = admin.runCommand({ replSetGetStatus: 1 })
  if (!status.ok) throw status
} catch (error) {
  if (error.codeName !== 'NotYetInitialized') throw error
  const init = admin.runCommand({
    replSetInitiate: {
      _id: 'rs0',
      members: [{ _id: 0, host: 'localhost:27017' }],
    },
  })
  if (!init.ok && init.codeName !== 'AlreadyInitialized')
    throw new Error(init.errmsg)
}

for (let attempt = 0; attempt < 30; attempt++) {
  if (admin.runCommand({ hello: 1 }).isWritablePrimary) quit(0)
  sleep(1000)
}
throw new Error('Local replica set did not elect a primary')
