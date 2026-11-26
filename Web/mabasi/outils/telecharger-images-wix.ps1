# ===========================================================================
#  MABASI - recupere les images et la video du site Wix actuel
#  A lancer UNE FOIS (double-clic sur telecharger-images-wix.bat)
#  Les fichiers sont enregistres dans ..\assets\
# ===========================================================================
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$assets = Join-Path (Split-Path -Parent $PSScriptRoot) "assets"
$files = @(
  @("https://static.wixstatic.com/media/afa7a7_68eaa881496f4c7ba194c80b621b1be5~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-01.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_68eaa881496f4c7ba194c80b621b1be5~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-01-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8715710fe529419da86e2c1a9752f863~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-02.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8715710fe529419da86e2c1a9752f863~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-02-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_63319b0234444b1290907d09bf23d6aa~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-03.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_63319b0234444b1290907d09bf23d6aa~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-03-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_676f71e144414889a545d17bcfa397a0~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-04.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_676f71e144414889a545d17bcfa397a0~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-04-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9d535e7717794996a8c4b5a8e126ad00~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-05.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9d535e7717794996a8c4b5a8e126ad00~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-05-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_589c19e69c74413f92cf3380159a1f67~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-06.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_589c19e69c74413f92cf3380159a1f67~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-06-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_f70df89bb4dc4579b08ec4d378820f4a~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-07.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_f70df89bb4dc4579b08ec4d378820f4a~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-07-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4b5072fe448e4b4792d8969153a3ecc6~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-08.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4b5072fe448e4b4792d8969153a3ecc6~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-08-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_468f93ce85c542f88786abb82a57af9a~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-09.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_468f93ce85c542f88786abb82a57af9a~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-09-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8c88cd029fd64ecd8249ed60454ef497~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-10.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8c88cd029fd64ecd8249ed60454ef497~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-10-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_5d6b64bd429545b49e0931686cc36458~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-11.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_5d6b64bd429545b49e0931686cc36458~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-11-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_1f659fa8ae71410698a027b64e2234b4~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\screen-printing-12.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_1f659fa8ae71410698a027b64e2234b4~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\screen-printing-12-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_bcb00fa826df4d759adbbf7959c36bac~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-01.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_bcb00fa826df4d759adbbf7959c36bac~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-01-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_bfbf1ea424cc4ebc9341a3fc3873159a~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-02.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_bfbf1ea424cc4ebc9341a3fc3873159a~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-02-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_7f505670395147629a194471e10d84f3~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-03.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_7f505670395147629a194471e10d84f3~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-03-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4c16610094494fc993aaa63044a0f220~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-04.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4c16610094494fc993aaa63044a0f220~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-04-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9b6648f4e9874ecc950785d6bd8e1099~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-05.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9b6648f4e9874ecc950785d6bd8e1099~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-05-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_12a270c10bc14ae9bc961c8e413e6a00~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-06.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_12a270c10bc14ae9bc961c8e413e6a00~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-06-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9cd1ee40535c458d8383931e6016122c~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-07.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9cd1ee40535c458d8383931e6016122c~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-07-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_b640dd06ce4249d9b2fdc947a146ee2e~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-08.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_b640dd06ce4249d9b2fdc947a146ee2e~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-08-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_aecaa3649014487e83ab11ef9a125828~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-09.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_aecaa3649014487e83ab11ef9a125828~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-09-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_bc7028eb54c04c139f83f1d4b68934dc~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-10.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_bc7028eb54c04c139f83f1d4b68934dc~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-10-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_a203bb73f97d407298f76bd8c80cb7d6~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-11.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_a203bb73f97d407298f76bd8c80cb7d6~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-11-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_e785566f2101402fb85b53003e104140~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\pad-printing-12.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_e785566f2101402fb85b53003e104140~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\pad-printing-12-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_a08e0ebdd6d644b08632a8d7f28fd17e~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-01.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_a08e0ebdd6d644b08632a8d7f28fd17e~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-01-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_cda658e5e51c4f178b39743eeddd9784~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-02.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_cda658e5e51c4f178b39743eeddd9784~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-02-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_ddb3082fea7248f2b915ac89e20256d4~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-03.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_ddb3082fea7248f2b915ac89e20256d4~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-03-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_09c85cd62f234faeb641b36aadddb2b7~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-04.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_09c85cd62f234faeb641b36aadddb2b7~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-04-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_b43b577bffb24171a934a3116677cd82~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-05.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_b43b577bffb24171a934a3116677cd82~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-05-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_30116e60a03f42e1bb15c776743187a5~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-06.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_30116e60a03f42e1bb15c776743187a5~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-06-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_236e523eb14642a4938e079935bca84e~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-07.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_236e523eb14642a4938e079935bca84e~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-07-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_626720b182084a9e9576e64f16abbfd8~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-08.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_626720b182084a9e9576e64f16abbfd8~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-08-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_99236103f92342b08a5a9fbdfafc146b~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-09.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_99236103f92342b08a5a9fbdfafc146b~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-09-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4b40babd0089458e9d02bc1e7e0c51d5~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-10.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4b40babd0089458e9d02bc1e7e0c51d5~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-10-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_e3df64c82eaf445eb30620440ad76d06~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-11.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_e3df64c82eaf445eb30620440ad76d06~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-11-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_34b490f49571493b89bc37e01894820c~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\transfers-12.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_34b490f49571493b89bc37e01894820c~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\transfers-12-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_41bab3653bec465cabe04469739ea6ec~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-01.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_41bab3653bec465cabe04469739ea6ec~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-01-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_b08782a22b964267b646a4663f4b7b73~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-02.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_b08782a22b964267b646a4663f4b7b73~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-02-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_985c2303f4aa436b95232121901be553~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-03.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_985c2303f4aa436b95232121901be553~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-03-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4c8c5ad8c8124e3aa6c46ec7af45b86a~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-04.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_4c8c5ad8c8124e3aa6c46ec7af45b86a~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-04-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_084ac47d5b4f4ad2a7a255c779a53096~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-05.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_084ac47d5b4f4ad2a7a255c779a53096~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-05-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9ac0288db5454065a6ac8727b55bfb51~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-06.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_9ac0288db5454065a6ac8727b55bfb51~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-06-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_1d01d81b6147471e8849b44ee0c5365e~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-07.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_1d01d81b6147471e8849b44ee0c5365e~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-07-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8fe39a5d5f8f484bb4b6bcce5ebadb5e~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-08.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8fe39a5d5f8f484bb4b6bcce5ebadb5e~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-08-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_a15098c4a65a4d7ca8661cf817aa4f35~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-09.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_a15098c4a65a4d7ca8661cf817aa4f35~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-09-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_2e237db1e5d64bb69c3a2d3125ff34be~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-10.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_2e237db1e5d64bb69c3a2d3125ff34be~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-10-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_5a2910ed4cb945b58bc58785ab7325ea~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-11.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_5a2910ed4cb945b58bc58785ab7325ea~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-11-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_5a3a4167955b4f47bd321417086d23ff~mv2.jpg/v1/fit/w_1600,h_1600,q_82/file.jpg", "img\gallery\embroidery-12.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_5a3a4167955b4f47bd321417086d23ff~mv2.jpg/v1/fill/w_600,h_600,al_c,q_78/file.jpg", "img\gallery\embroidery-12-thumb.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_7ce1a84ca98a4788b5a625aef52346e0~mv2.jpg/v1/fill/w_900,h_900,al_c,q_80/file.jpg", "img\service-screen.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_8464c529da984bb3a75d1494ca8b91b4~mv2.jpg/v1/fill/w_900,h_900,al_c,q_80/file.jpg", "img\service-pad.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_dab4d2ee1a0c4d7f833fc24904ab4a7f~mv2.jpg/v1/fill/w_900,h_900,al_c,q_80/file.jpg", "img\service-transfer.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_eef7767363004028bf3dd05e3af518cf~mv2.jpg/v1/fill/w_900,h_900,al_c,q_80/file.jpg", "img\service-embroidery.jpg"),
  @("https://static.wixstatic.com/media/afa7a7_c86a3b17c28547cfba94d0f8e23d69f1~mv2.png/v1/fit/w_900,h_900/file.png", "img\parabole.png"),
  @("https://static.wixstatic.com/media/afa7a7_b62072213f5b40bca390f684ea7df07e~mv2.png/v1/fit/w_900,h_900/file.png", "img\festineuch.png"),
  @("https://static.wixstatic.com/media/afa7a7_395d03762ff94a9a948176408a2cf73a~mv2.png/v1/fit/w_900,h_900/file.png", "img\festipiousse.png"),
  @("https://static.wixstatic.com/media/afa7a7_90e2e3476b6b4deb8cd33f66c344de16~mv2.png/v1/fit/w_900,h_900/file.png", "img\swisskicks.png"),
  @("https://static.wixstatic.com/media/afa7a7_fb9f52a3d814499ea06ca67a50b633ce~mv2.png/v1/fit/w_900,h_900/file.png", "img\porte-bonheur.png"),
  @("https://static.wixstatic.com/media/afa7a7_ae647c1dfcb8440b98e7e7548b8066e8~mv2.png/v1/fit/w_900,h_900/file.png", "img\ochsner.png"),
  @("https://static.wixstatic.com/media/afa7a7_6209ff6d03034e9d8dd4cf1674f2cc69~mv2.png/v1/fit/w_900,h_900/file.png", "img\stanley.png"),
  @("https://static.wixstatic.com/media/afa7a7_ae7a689b3f6340eea43cda7ddd51958b~mv2.png/v1/fit/w_900,h_900/file.png", "img\gildan.png"),
  @("https://static.wixstatic.com/media/afa7a7_96bcd17e5d084be4b2fa370d1f4901b0~mv2.png/v1/fit/w_900,h_900/file.png", "img\continental.png"),
  @("https://static.wixstatic.com/media/afa7a7_61c73e25cc954acaa0ec165377c41d6f~mv2.png/v1/fit/w_900,h_900/file.png", "img\clique.png"),
  @("https://static.wixstatic.com/media/afa7a7_a83fc4e59ce44713956514ed4019441b~mv2.png/v1/fit/w_258,h_258/file.png", "img\logo.png"),
  @("https://static.wixstatic.com/media/afa7a7_075fa8c5cd52497aab08b58dcff25791f000.jpg/v1/fill/w_1920,h_1080,q_80/poster.jpg", "img\hero-poster.jpg"),
  @("https://video.wixstatic.com/video/afa7a7_075fa8c5cd52497aab08b58dcff25791/720p/mp4/file.mp4", "video\hero.mp4")
)
$ok = 0; $ko = 0; $i = 0
foreach ($f in $files) {
  $i++
  $dest = Join-Path $assets $f[1]
  New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
  Write-Progress -Activity "Telechargement depuis Wix" -Status $f[1] -PercentComplete ($i / $files.Count * 100)
  try {
    Invoke-WebRequest -Uri $f[0] -OutFile $dest -UseBasicParsing -TimeoutSec 120
    $ok++
  } catch {
    Write-Host "ERREUR : $($f[1]) - $($_.Exception.Message)" -ForegroundColor Red
    $ko++
  }
}
Write-Host ""
Write-Host "Termine : $ok fichiers telecharges, $ko erreur(s)." -ForegroundColor Green
Write-Host "Pensez a le faire AVANT de resilier l'abonnement Wix."
Read-Host "Appuyez sur Entree pour fermer"
