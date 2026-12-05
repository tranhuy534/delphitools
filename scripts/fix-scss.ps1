$content = Get-Content 'c:\Users\DELL\hackvntools\app\styles\app.scss' -Raw
# Find the position of the comment and insert } before it
$pattern = '(?s)(\t\})(\s*?)(// covers the closed band, under the tab)'
$replacement = '$1}$2$3'
$newContent = $content -replace $pattern, $replacement
Set-Content 'c:\Users\DELL\hackvntools\app\styles\app.scss' $newContent
Write-Host "Fixed SCSS"