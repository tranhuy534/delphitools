$f = 'c:\Users\DELL\hackvntools\public\sitemap.xsl'

$content = @'
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9">

<xsl:output method="html" encoding="UTF-8" indent="yes" doctype-system="about:legacy-compat"/>

<xsl:template match="/">
    <html lang="vi">
    <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Sitemap - HACK.vn</title>
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.6; min-height: 100vh; }
            .container { max-width: 1100px; margin: 0 auto; padding: 40px 20px; }
            header { text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 1px solid #e2e8f0; }
            .logo { display: inline-flex; align-items: center; gap: 10px; font-size: 28px; font-weight: 700; color: #1e3a5f; text-decoration: none; margin-bottom: 8px; }
            .logo svg { width: 32px; height: 32px; }
            .subtitle { color: #64748b; font-size: 15px; }
            .stats { display: flex; justify-content: center; gap: 24px; margin-top: 16px; flex-wrap: wrap; }
            .stat { background: white; padding: 12px 24px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); font-size: 14px; }
            .stat strong { color: #1e3a5f; font-size: 20px; font-weight: 700; }
            .stat span { color: #64748b; }
            .table-wrapper { background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); overflow: hidden; border: 1px solid #e2e8f0; }
            table { width: 100%; border-collapse: collapse; font-size: 14px; }
            thead { background: #1e3a5f; color: white; }
            th { padding: 16px 20px; text-align: left; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; }
            th:first-child { border-top-left-radius: 12px; } th:last-child { border-top-right-radius: 12px; }
            tbody tr { border-bottom: 1px solid #f1f5f9; transition: background 0.15s ease; }
            tbody tr:last-child { border-bottom: none; } tbody tr:hover { background: #f8fafc; }
            td { padding: 14px 20px; vertical-align: middle; }
            .url-cell { display: flex; align-items: center; gap: 10px; }
            .url-link { color: #2563eb; text-decoration: none; font-weight: 500; word-break: break-all; max-width: 100%; overflow-wrap: anywhere; }
            .url-link:hover { text-decoration: underline; }
            .url-link::before { content: ""; display: inline-block; width: 16px; height: 16px; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232563eb' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'%3E%3C/path%3E%3Cpolyline points='15 3 21 3 21 9'%3E%3C/polyline%3E%3Cline x1='10' y1='14' x2='21' y2='3'%3E%3C/line%3E%3C/svg%3E") center/contain no-repeat; margin-right: 6px; flex-shrink: 0; }
            .priority-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
            .priority-high { background: #dcfce7; color: #166534; }
            .priority-medium { background: #fef3c7; color: #92400e; }
            .priority-low { background: #fee2e2; color: #991b1b; }
            .changefreq { color: #475569; font-size: 13px; }
            .lastmod { color: #334155; font-variant-numeric: tabular-nums; }
            .footer { text-align: center; margin-top: 24px; color: #94a3b8; font-size: 13px; }
            .footer a { color: #2563eb; text-decoration: none; } .footer a:hover { text-decoration: underline; }
            .xml-notice { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 16px 20px; margin-top: 24px; font-size: 13px; color: #92400e; }
            .xml-notice code { background: #fef3c7; padding: 2px 6px; border-radius: 4px; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; }
            @media (max-width: 768px) { .container { padding: 24px 16px; } th, td { padding: 12px 14px; font-size: 13px; } .stats { gap: 12px; } .stat { padding: 10px 16px; } }
        </style>
    </head>
    <body>
        <div class="container">
            <header>
                <a href="https://hack.vn/" class="logo" target="_blank" rel="noopener">
                    <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="32" height="32" rx="8" fill="#1e3a5f"/>
                        <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="white">HACK</text>
                    </svg>
                    <span>.vn</span>
                </a>
                <p class="subtitle">Sitemap XML - Danh sách đầy đủ các trang của HACK.vn</p>
                <div class="stats">
                    <div class="stat"><strong><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></strong><span> URL</span></div>
                    <div class="stat"><strong><xsl:value-of select="substring-before(sitemap:urlset/sitemap:url[1]/sitemap:lastmod, 'T')"/></strong><span> Cập nhật</span></div>
                </div>
            </header>
            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th style="width: 50%;">Đường dẫn (URL)</th>
                            <th style="width: 15%;">Mức độ ưu tiên</th>
                            <th style="width: 18%;">Tần suất cập nhật</th>
                            <th style="width: 17%;">Cập nhật lần cuối</th>
                        </tr>
                    </thead>
                    <tbody>
                        <xsl:for-each select="sitemap:urlset/sitemap:url">
                            <tr>
                                <td><div class="url-cell"><a href="{sitemap:loc}" class="url-link" target="_blank" rel="noopener"><xsl:value-of select="sitemap:loc"/></a></div></td>
                                <td><xsl:choose><xsl:when test="number(sitemap:priority) >= 0.9"><span class="priority-badge priority-high"><xsl:value-of select="format-number(sitemap:priority, '0.0')"/></span></xsl:when><xsl:when test="number(sitemap:priority) >= 0.8"><span class="priority-badge priority-medium"><xsl:value-of select="format-number(sitemap:priority, '0.0')"/></span></xsl:when><xsl:otherwise><span class="priority-badge priority-low"><xsl:value-of select="format-number(sitemap:priority, '0.0')"/></span></xsl:otherwise></xsl:choose></td>
                                <td class="changefreq"><xsl:value-of select="sitemap:changefreq"/></td>
                                <td class="lastmod"><xsl:value-of select="substring-before(sitemap:lastmod, 'T')"/></td>
                            </tr>
                        </xsl:for-each>
                    </tbody>
                </table>
            </div>
            <div class="xml-notice"><strong>🤖 Dành cho máy tìm kiếm:</strong> Tệp này là <code>sitemap.xml</code> chuẩn XML để Google Bot và các công cụ tìm kiếm khác thu thập dữ liệu. Giao diện này chỉ hiển thị cho người dùng tham khảo thông qua XSL Stylesheet.</div>
            <footer class="footer"><p>© <xsl:value-of select="substring-before(sitemap:urlset/sitemap:url[1]/sitemap:lastmod, '-')"/> HACK.vn — Bộ 80+ công cụ trực tuyến miễn phí trên trình duyệt</p><p><a href="https://hack.vn/" target="_blank" rel="noopener">Truy cập HACK.vn</a></p></footer>
        </div>
    </body>
    </html>
</xsl:template>

</xsl:stylesheet>
'@

Set-Content -Path $f -Value $content -Encoding UTF8
Write-Host "XSL file written successfully"