"use strict";
// One-time candidate resolver. Only touches manifests; npm supplies authentic lock metadata.
const fs=require("node:fs");
const p=JSON.parse(fs.readFileSync("package.json","utf8"));
Object.assign(p.dependencies,{"adm-zip":"0.6.1","compression":"1.8.2","express":"4.22.3","multer":"2.5.0"});
Object.assign(p.overrides??={},{"proxy-addr":"2.0.8","body-parser":"1.20.9","qs":"6.16.1","brace-expansion":"5.0.12","minimatch":"11.0.10"});
fs.writeFileSync("package.json",JSON.stringify(p,null,2)+"\n");
