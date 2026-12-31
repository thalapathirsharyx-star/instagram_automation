// Node.js 25+ removed `buffer.SlowBuffer`, which `buffer-equal-constant-time`
// (via @nestjs/jwt -> jsonwebtoken -> jwa) still accesses at module load.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const bufferMod = require('buffer');
if (!bufferMod.SlowBuffer) {
  bufferMod.SlowBuffer = bufferMod.Buffer;
}
