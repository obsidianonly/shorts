// node render/storybook/still.js <scene> <t> <d>  -> prints SVG (preview without a browser)
const S = require('./scenes.js');
const [name, t = '2', d = '8'] = process.argv.slice(2);
process.stdout.write(S.scene(name, Number(t), Number(d)));
