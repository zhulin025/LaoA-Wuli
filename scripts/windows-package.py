"""Package a fresh npm run build as a portable Windows ZIP. Standard library only."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
html = '物理实验室.html'
guide = """物理实验室 · Windows 免安装版

1. 右键点击下载的 ZIP，选择“全部解压”。
2. 打开解压后的文件夹，双击“物理实验室.html”。
3. 点击左上角“课程目录”选择初中或高中实验。

课件可断网使用，不需要安装 Node.js，也不用打开命令行。
如果双击后打开了文本编辑器，请右键选择“打开方式”，选用 Edge 等现代浏览器。
三维视图需要 WebGL 2。没有 WebGL 2 时会使用二维视图。

拖动空白处旋转，滚轮缩放。点击“实验指导”查看操作方法。
收藏和记录保存在浏览器本地，移动文件或换电脑前可从“实验记录”导出 CSV。

项目主页  https://github.com/zhulin025/LaoA-Wuli
"""

# Use an explicit allowlist. Never include the working tree, .env or build caches.
files = {
    html: (root / 'dist' / html).read_bytes(),
    '使用说明.txt': guide.replace('\n', '\r\n').encode('utf-8-sig'),
    'LICENSE.txt': (root / 'LICENSE').read_bytes(),
    'THIRD-PARTY.txt': (root / 'dist' / 'THIRD-PARTY.txt').read_bytes(),
}
page = files[html].decode('utf-8')
if ('<script type="module">' not in page or '<style>' not in page
        or '"/assets/' in page or 'src="/src/' in page
        or 'data:image/webp;base64,' not in page):
    raise ValueError('请先运行 npm run build 生成完整的离线课件。')

output = root / 'outputs' / 'LaoA-Wuli-Windows.zip'
output.parent.mkdir(exist_ok=True)
with ZipFile(output, 'w') as archive:
    for name, content in files.items():
        item = ZipInfo(name, (2026, 12, 27, 0, 0, 0))
        item.create_system = 0
        item.external_attr = 0x20  # normal Windows archive file
        archive.writestr(item, content, compress_type=ZIP_DEFLATED, compresslevel=9)

with ZipFile(output) as archive:
    if archive.namelist() != list(files) or any(archive.read(n) != data for n, data in files.items()):
        raise ValueError('ZIP 校验失败。')
    for item in archive.infolist():
        print(f'{item.filename}  {item.file_size:,} bytes')
print(f'{output.name}  {output.stat().st_size:,} bytes')
