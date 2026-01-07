// const multer = require('multer')
// const path = require('path');
// const storage = multer.diskStorage({
//     destination: "./uploads",
//     filename: (req, file,cb) =>{
//         cb(null, Date.now()+ path.extname(file.originalname));
//     }
// });
// const upload = multer({storage});
// module.exports = upload
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../utils/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "cravex_recipes",
    allowed_formats: ["jpg", "jpeg", "png"],
  },
});

const upload = multer({ storage });

module.exports = upload;
