<?php
// Enquiry handler. Needs api/config.php (copy config.sample.php, set 'to' and 'from'). Not active in the preview.
header('Content-Type: application/json; charset=utf-8');
function out($ok, $err = null, $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok, 'error' => $err], JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 'Methode nicht erlaubt.', 405);
$cfgFile = __DIR__ . '/config.php';
if (!is_file($cfgFile)) out(false, 'Der Versand ist noch nicht eingerichtet.', 503);
$cfg = require $cfgFile;
if (empty($cfg['to']) || empty($cfg['from'])) out(false, 'Der Versand ist noch nicht eingerichtet.', 503);
if (!empty($_POST['website'])) out(true); // honeypot
$clean = fn($k, $max) => trim(mb_substr(preg_replace('/[\r\n\t]+/', ' ', (string)($_POST[$k] ?? '')), 0, $max));
$name = $clean('name', 120); $tel = $clean('tel', 40); $mail = $clean('mail', 160); $plz = $clean('plz', 5); $vh = $clean('vorhaben', 40); $start = $clean('start', 60);
$msg = trim(mb_substr(str_replace("\r", '', (string)($_POST['text'] ?? '')), 0, 1500));
if (mb_strlen($name) < 2 || !preg_match('/^[+()\d][\d\s\/()+\-]{5,}$/', $tel) || !preg_match('/^\d{5}$/', $plz) || empty($_POST['consent'])) out(false, 'Bitte alle Pflichtfelder ausfüllen.', 422);
if ($mail !== '' && !filter_var($mail, FILTER_VALIDATE_EMAIL)) out(false, 'E-Mail-Adresse ungültig.', 422);
$ipf = sys_get_temp_dir() . '/im_' . md5($_SERVER['REMOTE_ADDR'] ?? '');
if (is_file($ipf) && time() - filemtime($ipf) < 20) out(false, 'Bitte einen Moment warten.', 429);
touch($ipf);
$body = "Neue Bauanfrage über die Website\n\nVorhaben: $vh\nPLZ: $plz\nStart: $start\nName: $name\nTelefon: $tel\nE-Mail: $mail\n\n$msg\n";
$subject = '=?UTF-8?B?' . base64_encode("Bauanfrage: $vh ($name)") . '?=';
$h = "From: {$cfg['from']}\r\nContent-Type: text/plain; charset=UTF-8\r\n";
if (!mail($cfg['to'], $subject, $body, $h)) out(false, 'Der Versand ist fehlgeschlagen.', 500);
out(true);
