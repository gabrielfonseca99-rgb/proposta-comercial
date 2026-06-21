# Banco de Dados (Rodar no phpMyAdmin)
Para voltar o funcionamento todo para a tabela `profiles` como era antes, reverta a criação de outras tabelas e certifique-se de que a tabela `profiles` tenha tudo que é necessário (como a coluna `companies` para as empresas e `password` para a senha). Execute este SQL:

```sql
-- Garante que as colunas necessárias existam na tabela profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS companies TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS password VARCHAR(255);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role VARCHAR(50);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Remove a tabela usuários que estava causando confusão (se ela existir)
DROP TABLE IF EXISTS usuarios;
```

---

# Arquivos da pasta `/api/` (Seu servidor PHP)
Vou te passar o código PHP completo de cada endpoint, focado totalmente na tabela `profiles` e usando o arquivo `db.php` conforme você instruiu. Substitua o conteúdo dos arquivos existentes pelos códigos abaixo:

### Caminho: `/api/login.php`
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));
if (!isset($data->email) || !isset($data->password)) {
    echo json_encode(["erro" => "Email e senha são obrigatórios"]);
    exit;
}

$email = $data->email;
$password = $data->password;

$stmt = $pdo->prepare("SELECT * FROM profiles WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

// Verifica a senha comparando diretamente o texto ou o hash
if ($user && ($password === $user['password'] || password_verify($password, $user['password']))) {
    echo json_encode([
        "id" => $user['id'],
        "email" => $user['email'],
        "name" => $user['name'] ?? $user['full_name'] ?? '',
        "role" => $user['role'] ?? 'CONSULTANT',
        "avatarUrl" => $user['avatar_url'] ?? '',
        "companies" => $user['companies'] ?? '["cidadania_italiana"]'
    ]);
} else {
    echo json_encode(["erro" => "Credenciais inválidas"]);
}
?>
```

### Caminho: `/api/criar_usuario.php`
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));
if (!isset($data->email) || !isset($data->password)) {
    echo json_encode(["erro" => "Dados insuficientes (email/senha)"]);
    exit;
}

$email = $data->email;
$name = $data->name ?? '';
$password = password_hash($data->password, PASSWORD_DEFAULT);
$role = $data->role ?? 'CONSULTANT';
$avatarUrl = $data->avatarUrl ?? '';
$companies = isset($data->companies) ? json_encode($data->companies) : '["cidadania_italiana"]';

try {
    $stmt = $pdo->prepare("INSERT INTO profiles (email, password, name, role, avatar_url, companies) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$email, $password, $name, $role, $avatarUrl, $companies]);
    echo json_encode(["success" => true, "message" => "Usuário criado com sucesso na tabela profiles"]);
} catch (PDOException $e) {
    if ($e->getCode() == 23000) { // Constraint violation (duplicate entry)
        echo json_encode(["erro" => "Este email já está cadastrado"]);
    } else {
        echo json_encode(["erro" => "Erro ao criar: " . $e->getMessage()]);
    }
}
?>
```

### Caminho: `/api/listar_usuarios.php`
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db.php';

try {
    $stmt = $pdo->query("SELECT id, email, name, role, avatar_url, companies FROM profiles ORDER BY name ASC");
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($users);
} catch (PDOException $e) {
    echo json_encode(["erro" => "Erro ao buscar usuários: " . $e->getMessage()]);
}
?>
```

### Caminho: `/api/deletar_usuario.php`
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));
if (!isset($data->email)) {
    echo json_encode(["erro" => "Email é obrigatório"]);
    exit;
}

try {
    $stmt = $pdo->prepare("DELETE FROM profiles WHERE email = ?");
    $stmt->execute([$data->email]);
    echo json_encode(["success" => true, "message" => "Usuário removido da tabela profiles"]);
} catch (PDOException $e) {
    echo json_encode(["erro" => "Erro ao deletar: " . $e->getMessage()]);
}
?>
```

### Caminho: `/api/atualizar_perfil.php`
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));
if (!isset($data->email) || !isset($data->role)) {
    echo json_encode(["erro" => "Email e função obrigatórios"]);
    exit;
}

try {
    $stmt = $pdo->prepare("UPDATE profiles SET role = ? WHERE email = ?");
    $stmt->execute([$data->role, $data->email]);
    echo json_encode(["success" => true, "message" => "Função atualizada com sucesso na tabela profiles"]);
} catch (PDOException $e) {
    echo json_encode(["erro" => "Erro ao atualizar: " . $e->getMessage()]);
}
?>
```
