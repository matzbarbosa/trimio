interface BaseTemplateProps {
  content: string;
  previewText?: string;
}

export function baseTemplate({
  content,
  previewText,
}: BaseTemplateProps): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Trimio</title>
  ${previewText ? `<meta name="x-apple-disable-message-reformatting"><!--[if !mso]><!--><style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');</style><!--<![endif]-->` : ""}
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #f5f5f5;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    .wrapper { padding: 40px 20px; }
    .container {
      max-width: 480px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    .header {
      background: #000000;
      padding: 32px 40px;
      text-align: center;
    }
    .logo {
      font-size: 28px;
      font-weight: 700;
      color: #ffffff;
      letter-spacing: -0.5px;
    }
    .logo-icon {
      display: inline-block;
      width: 40px;
      height: 40px;
      background: #ffffff;
      border-radius: 12px;
      margin-bottom: 12px;
      line-height: 40px;
      font-size: 20px;
    }
    .content {
      padding: 40px;
    }
    .footer {
      padding: 24px 40px;
      background: #fafafa;
      text-align: center;
      border-top: 1px solid #eee;
    }
    .footer-text {
      font-size: 12px;
      color: #999;
      line-height: 1.6;
    }
    .footer-links {
      margin-top: 16px;
    }
    .footer-links a {
      color: #666;
      text-decoration: none;
      font-size: 12px;
      margin: 0 8px;
    }
    .social-links {
      margin-top: 16px;
    }
    .social-links a {
      display: inline-block;
      width: 32px;
      height: 32px;
      background: #e5e5e5;
      border-radius: 8px;
      margin: 0 4px;
      line-height: 32px;
      text-align: center;
      text-decoration: none;
      color: #666;
      font-size: 14px;
    }
    @media (max-width: 520px) {
      .wrapper { padding: 20px 16px; }
      .container { border-radius: 20px; }
      .header { padding: 24px 24px; }
      .content { padding: 32px 24px; }
      .footer { padding: 20px 24px; }
    }
  </style>
</head>
<body>
  ${previewText ? `<div style="display:none;font-size:1px;color:#f5f5f5;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${previewText}</div>` : ""}
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="logo-icon">✂️</div>
        <div class="logo">Trimio</div>
      </div>
      <div class="content">
        ${content}
      </div>
      <div class="footer">
        <p class="footer-text">
          © ${new Date().getFullYear()} Trimio. All rights reserved.<br>
          Your premium barbershop booking experience.
        </p>
        <div class="social-links">
          <a href="#">𝕏</a>
          <a href="#">in</a>
          <a href="#">ig</a>
        </div>
        <div class="footer-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Unsubscribe</a>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
  `.trim();
}
