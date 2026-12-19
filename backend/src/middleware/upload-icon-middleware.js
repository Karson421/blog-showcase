import multer from "multer";
import path from "node:path";
import {randomUUID} from "node:crypto";

const types = new Map([["image/jpeg",".jpg"],["image/png",".png"],["image/webp",".webp"],["image/gif",".gif"]]);
const storage = multer.diskStorage({
  destination: path.join(process.cwd(),"public/images"),
  filename: (_,file,done) => done(null,randomUUID()+types.get(file.mimetype))
});
export const upload = multer({
  storage, limits:{files:1,fileSize:5*1024*1024},
  fileFilter: (_, file, done) => types.has(file.mimetype)
    ? done(null,true) : done(new Error("Choose a JPEG, PNG, WebP or GIF."))
});
export const uploadIcon = upload.single("icon");
