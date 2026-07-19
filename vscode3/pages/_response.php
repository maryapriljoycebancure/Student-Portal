<?php
function portal_response(string $action, array $data = []): void
{
    header('Content-Type: application/json');
    echo json_encode([
        'ok' => true,
        'action' => $action,
        'data' => $data,
    ]);
}
?>