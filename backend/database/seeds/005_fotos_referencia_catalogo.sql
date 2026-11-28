BEGIN;

-- Fotos de referencia de la misma familia que el producto de ejemplo.
WITH fotos (prefijo, familia, url_anterior, url_nueva) AS (
    VALUES
        -- https://techpointperu.com/teclado-logitech-k120-usb-sp-black-es.html
        ('TEC', 1, 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Keyboard_photo.jpg/500px-Keyboard_photo.jpg', 'https://techpointperu.com/image/cache/catalog/2023/920-004422-800x800.jpg'),
        -- https://vitinhscom.vn/mouse-logitech-m185-1
        ('TEC', 2, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Logitech-mouse.JPG/330px-Logitech-mouse.JPG', 'https://bizweb.dktcdn.net/100/497/222/products/6988-chu-t-logitech-m185-wireless-a5498d7f-d936-49ce-94bf-262ce6c9953c.jpg?v=1701145770907'),
        -- https://dummyjson.com/products/101
        ('TEC', 3, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Headphones.jpg/500px-Headphones.jpg', 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp'),
        -- https://www.purplepanda.ie/logitech-c920-hd-pro-webcam-15-mp-1920-x-1080-pixels-usb-2-0-black
        ('TEC', 4, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Webcam_01.jpg/330px-Webcam_01.jpg', 'https://media.stockinthechannel.com/pic/HqGcxI1tTkCTzWqCyeE4GQ.c-r.jpg'),
        -- https://switchtechnology.pt/produto/microfone-hyperx-solocast-standalone-usb/
        ('TEC', 5, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/USB-Microphone.jpg/330px-USB-Microphone.jpg', 'https://switchtechnology.pt/switch-cont/uploads/2023/03/4p5p8aa-1200x1200.jpg'),
        -- https://mac-center.com.pe/products/adaptador-de-corriente-usb-c-de-20-w-mwvv3am-a
        ('TEC', 6, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/USB_wall_charger.JPG/500px-USB_wall_charger.JPG', 'https://cdn.shopify.com/s/files/1/0632/7880/9324/files/20w-usb-c-power-adapter__MU7T2_AV2.png?v=1723051422&width=1445'),
        -- https://www.esseshop.it/apple-homepod-mini-space-gray-p-207901.html?srsltid=AfmBOoraX0VhGNWKWdDx-6IEWqJ1nPIqSG8An3hculuKo5ZQ0cfC9nrK
        ('TEC', 7, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Bluetooth_Speaker.jpg/330px-Bluetooth_Speaker.jpg', 'https://www.esseshop.it/getimage/products/EsseShop.it-Apple-MY5G2SM_A_0.jpg'),
        -- https://www.technopark.ru/usb-razvetvitel-ugreen-us173-otg-usb-ausb-c-chernyy-20808/
        ('TEC', 8, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/UBS-OTG_adapter.jpg/500px-UBS-OTG_adapter.jpg', 'https://cdn1.technopark.ru/technopark/photos_resized/product/1000_1000/686859/1_686859.jpg'),
        -- https://www.maccenter.vn/RainDesign-mStand.aspx
        ('TEC', 9, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Laptop_stand.jpg/500px-Laptop_stand.jpg', 'https://www.maccenter.vn/Accessories/RainDesign-mStand-Silver-A.jpg'),
        -- https://www.anker-il.co.il/product/anker-4port-ultra-slim-usb-30-data-hub-black-a7516
        ('TEC', 10, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/USB_hubs.jpg/330px-USB_hubs.jpg', 'https://www.anker-il.co.il/images/site/products/bc37782a-3b0f-4d8b-b5a8-ba591ec3ff73.jpg'),
        -- https://www.ikea.com.hk/en/products/luminaires/desk-and-clamp-lamps/tertial-art-40450802
        ('HOG', 1, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/A_desk_lamp.jpg/500px-A_desk_lamp.jpg', 'https://www.ikea.com.hk/dairyfarm/hk/images/093/0609306_PE684440_S5.jpg'),
        -- https://www.ikea.com.tw/zh/products/boxes-and-organisers/organisers/dronjons-art-80428828
        ('HOG', 2, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Pen_Holder.jpg/500px-Pen_Holder.jpg', 'https://www.ikea.com.tw/dairyfarm/tw/images/699/0669935_PE715475_S5.jpg'),
        -- https://www.ikea.com/ma/fr/p/lack-etagere-murale-blanc-90282180/
        ('HOG', 3, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Items_On_A_Shelf.jpg/330px-Items_On_A_Shelf.jpg', 'https://www.ikea.com/pimg/0388205_pe558527_s5.jpg?f=sg'),
        -- https://www.ikea.cn/cn/en/p/bondtolvan-wall-clock-grey-pink-10511010/
        ('HOG', 4, 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Wall_Clock.jpg/500px-Wall_Clock.jpg', 'https://file.app.ikea.cn/cn/en/images/products/bondtolvan-wall-clock-grey-pink__1038512_pe839712_s5.jpg'),
        -- https://www.ikea.com/ma/fr/p/gurli-housse-de-coussin-rouge-40598771/
        ('HOG', 5, 'https://upload.wikimedia.org/wikipedia/commons/a/a0/Throw_pillows.jpg', 'https://www.ikea.com/ma/fr/images/products/gurli-housse-de-coussin-rouge__1415171_pe975173_s5.jpg?f=xs'),
        -- https://www.ikea.com/om/en/p/daidai-plant-pot-brass-colour-70359420/
        ('HOG', 6, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Plant_at_pot.jpg/500px-Plant_at_pot.jpg', 'https://www.ikea.com/om/en/images/products/daidai-plant-pot-brass-colour__0638859_pe699221_s5.jpg'),
        -- https://www.ikea.com/jp/ja/p/ostbit-tray-bamboo-30376723/
        ('HOG', 7, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/A_Tray.jpg/500px-A_Tray.jpg', 'https://www.ikea.com/jp/ja/images/products/ostbit-tray-bamboo__0542354_pe654009_s5.jpg?f=xxl'),
        -- https://www.laredim.com/product/5a8a7-branas-00282405/rattan
        ('HOG', 8, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Wicker_basket.jpg/500px-Wicker_basket.jpg', 'https://www.laredim.com/static/content/thumbs/1520-1520/e/12/wx5wz3-825a0b1d83ce20cad9fa573044f7912e.jpeg'),
        -- https://www.ikea.cn/cn/en/p/tjusig-hat-and-coat-stand-black-90161927/
        ('HOG', 9, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bespoke_Coat_Rack.jpg/330px-Bespoke_Coat_Rack.jpg', 'https://img.app.ikea.cn/cn/en/images/products/tjusig-hat-and-coat-stand-black__0397360_pe562493_s5.jpg'),
        -- https://www.ikea.com/pt/pt/p/fiskbo-moldura-branco-10300395/
        ('HOG', 10, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Frame_picture.jpg/330px-Frame_picture.jpg', 'https://www.ikea.com/pt/pt/images/products/fiskbo-moldura-branco__0638091_pe698696_s5.jpg'),
        -- https://www.decathlon.co.th/en-TH/p/20-l-hiking-backpack-nh100-arpenaz-blue-quechua-8583155.html
        ('ACC', 1, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Wikimedia_swag_backpack.jpg/500px-Wikimedia_swag_backpack.jpg', 'https://contents.mediadecathlon.com/p1976015/k%2435276b99a214601d5e14a301ecb29c77/20-l-hiking-backpack-nh100-arpenaz-blue-quechua-8583155.jpg'),
        -- https://thermos.com/collections/stainless-king-collection-2
        ('ACC', 2, 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Vacuum_Flask.jpg', 'https://thermos.com/cdn/shop/products/SK2000MDB_PRES_1000px.png?v=1623680093'),
        -- https://www.decathlon.ci/p/331321-113186-sac-de-sport-20l-noir.html
        ('ACC', 3, 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Vintage_Duffel_Bag_%2815550907613%29.jpg', 'https://contents.mediadecathlon.com/p2038081/k%242375f49e688f12688078c456f5973b29/sac-de-fitness-20l-rose.jpg'),
        -- https://www.decathlon.be/fr/tous-les-sports/randonnee/sacs-banane-sacoches-de-randonnee
        ('ACC', 4, 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Fannypack2a.jpg', 'https://contents.mediadecathlon.com/p2621813/k%24a628522028880ef020d90501f846def1/picture.jpg?f=969x0&format=auto'),
        -- https://eu.eastpak.com/en-gb/products/benchmark-single-ek000372008
        ('ACC', 5, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Pencil_case_with_pencils.jpg/330px-Pencil_case_with_pencils.jpg', 'https://eu.eastpak.com/cdn/shop/files/EK000372008-ALT5.jpg?v=1760036247&width=1200'),
        -- https://www.ikea.cn/cn/en/p/rensare-bag-check-pattern-black-70432500/
        ('ACC', 6, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/011Aa._Fabric_cosmetic_bags.jpg/330px-011Aa._Fabric_cosmetic_bags.jpg', 'https://www.ikea.cn/cn/en/images/products/vaerldens-accessory-bag-black__0976470_pe813242_s4.jpg'),
        -- https://www.decathlon.co.kr/p/%EB%9F%AC%EB%8B%9D-5%ED%8C%A8%EB%84%90-%EC%BA%A1-%EB%AA%A8%EC%9E%90-kiprun-8787705.html
        ('ACC', 7, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/CAPS.jpg/330px-CAPS.jpg', 'https://contents.mediadecathlon.com/p2394569/k%24351c9cb82f333e21988bab7a124be0af/%EB%9F%AC%EB%8B%9D-5%ED%8C%A8%EB%84%90-%EC%BA%A1-%EB%AA%A8%EC%9E%90-kiprun-8787705.jpg?f=1920x0&format=auto'),
        -- https://hamiltonandadams.com/products/bellroy-note-sleeve-black
        ('ACC', 8, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Leather_wallets.jpg/330px-Leather_wallets.jpg', 'https://hamiltonandadams.com/cdn/shop/products/0_7.jpg?v=1773093521&width=1460'),
        -- https://www.homestoreandmore.ie/lunch-boxes/sistema-bento-1.65l-lunch-box/074125.html
        ('ACC', 9, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Bento_box.png/330px-Bento_box.png', 'https://www.homestoreandmore.ie/dw/image/v2/BCBN_PRD/on/demandware.static/-/Sites-master/default/dw2d4dd9c3/images/Sistema-Bento-1.65L-Lunch-Box-lunch-boxes-074125-hi-res-1.jpg?sw=1500'),
        -- https://noblepack.com/products/hard-shell-brushed-eyeglass-case
        ('ACC', 10, 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Glasses_and_case_%28AM_70349-2%29.jpg/330px-Glasses_and_case_%28AM_70349-2%29.jpg', 'https://noblepack.com/cdn/shop/products/opca6-blk-4.jpg?v=1619297701&width=3000')
), series AS (
    SELECT prefijo || '-DEMO-' || lpad(numero::text, 3, '0') AS codigo,
           url_anterior, url_nueva
    FROM fotos
    CROSS JOIN LATERAL generate_series(
        (familia - 1) * 30 + 1, LEAST(familia * 30, 298)
    ) AS numeros(numero)
), originales AS (
    SELECT prefijo || '-' || lpad(familia::text, 3, '0') AS codigo,
           url_anterior, url_nueva
    FROM fotos
    WHERE familia IN (1, 2)
), imagenes AS (
    SELECT codigo, url_anterior, url_nueva FROM series
    UNION ALL
    SELECT codigo, url_anterior, url_nueva FROM originales
)
UPDATE public.productos AS producto
SET imagen_url = imagenes.url_nueva
FROM imagenes
WHERE producto.codigo = imagenes.codigo
  AND (
      NULLIF(btrim(producto.imagen_url), '') IS NULL
      OR producto.imagen_url LIKE 'https://placehold.co/%'
      OR producto.imagen_url = imagenes.url_anterior
  );

COMMIT;
