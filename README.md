# AeroAtlas 1.0 · 全球机场探索

双击 `index.html`，用新版 Safari、Chrome、Firefox 或 Edge 打开。请保留同目录中的 JS、CSS 和 assets 文件。地图、机场目录、搜索、距离计算和渲染都在本地完成，无需安装依赖或启动服务器。

## Language · 语言

The globe starts in English with no airport selected. Click **中文** to switch to Simplified Chinese and **EN** to return to English. Click the AeroAtlas logo to clear the selection and restore the globe. Airport and city names retain the original spelling from the dataset.

每次打开页面默认使用英文，首页不预选机场。右上角的「中文」和「EN」可随时切换界面语言，保留当前选择、测距和筛选条件。机场名、城市名沿用原始数据中的拼写。

## Nearest · 球面 Voronoi 分区

Choose **Nearest** and select any point on the globe, enter coordinates or click **Use my location**. Each colored region belongs to the airport closest by great-circle distance. The highlighted cell and nearby list follow the current airport filter. Click **Zoom to region** to see the whole cell. Airport codes can also be searched in this mode.

点击「最近机场」，可在地球上任意选点、输入坐标，或点击「使用我的位置」并允许浏览器定位。每个区域对应球面距离最近的机场，分区颜色仅用于区分相邻区域。薄荷绿高亮选中的分区，白色圆圈代表所选位置。手机上可展开结果卡片，点击「查看分区」调整视角。右上角的筛选会改变分区及最近机场结果。

分区在浏览器本地按需计算，切换到另一个筛选条件时重新划分。定位只在你主动点击时请求，浏览器若无法定位，可以手动输入经纬度。

## 试试看

- 在搜索框输入 `YVR`、`YUL`、`Montréal`、`温哥华`，用方向键和回车选择结果。支持三字码、ICAO、英文机场名、城市名和部分中文城市名。
- 拖动旋转、滚轮或双指缩放。放大到 5 倍时显示当前筛选范围内所有机场的点位，标签会避让。点标记或三字码查看详情。手机上可用卡片箭头展开更多信息。
- 点击地球空白处查询最近五座机场，按住 Shift 可以忽略附近标记。搜索框也接受十进制纬度和经度，如 `49.285, -123.120`。默认最近为 CXH，切换至大型机场后最近为 YVR。右侧筛选会影响搜索、距离查询和随机选择。
- 在 YVR 详情点「从这里测距」，再搜索 YUL，结果约为 3,682 公里。连线表示球面最短路径，无法判断是否有实际航班。
- 点击「地球另一端」，然后在地球上选点或搜索，查看对跖点的最近机场。点击左上角标志回到初始状态。
- 「使用我的位置」仅在主动点击时向浏览器请求权限。离线或浏览器安全设置可能使定位不可用，可直接输入坐标。网站不存储位置，也不上传位置到应用服务器。
- 按 / 开始搜索。地球聚焦时可用方向键旋转、加减键缩放。按 Esc 关闭面板。

## 部署到 GitHub Pages

将这个文件夹内的**文件和子目录**放在仓库根目录，确保 `index.html` 与 `assets/` 同级。GitHub Pages 可从 main 分支的根目录发布。所有资源使用相对路径，仓库名称可自行选择。无需密钥、构建工具或数据库。详见 [GitHub Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 数据与限制

- [OurAirports](https://ourairports.com/data/) 提供公共领域机场数据。2026-12-13 导入，收录 9,050 条有有效三字码和经纬度、未标记为关闭的机场记录，包含直升机场和水上机场。此目录可能有遗漏，不保证与 IATA 官方名录完全同步。定期航班字段为静态快照。仅供地理探索。
- 距离使用 Haversine 球面公式，半径 6371.0088 km，按机场参考点计算，不表示道路距离、旅行时间或实际飞行里程。
- 地球使用 D3 正射投影。底图来自 [Natural Earth](https://www.naturalearthdata.com/) 与 [world-atlas](https://github.com/topojson/world-atlas)，适合全球和区域尺度。高倍放大后海岸线会有简化，不含街道和机场建筑。
- 本地打包 D3、TopoJSON Client 和 world-atlas，许可文件在 assets 中。

## 可选更新

仅当需要重新获取机场数据时，在此目录用 Python 3 运行 `python3 scripts/update_airports.py`。脚本联网下载 airports.csv 和 countries.csv，验证后重建 assets/airports.js。也可运行 `python3 scripts/update_airports.py /path/to/csv-folder` 读取已下载的文件。更新后刷新网页并重新上传数据文件。初次使用不需要运行脚本。
