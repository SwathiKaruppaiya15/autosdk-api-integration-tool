def generate_mock_server(api_schema: dict) -> str:
    lines = [
        "from fastapi import FastAPI",
        "app = FastAPI()",
        ""
    ]

    for ep in api_schema.get("endpoints", []):
        method = ep["method"].lower()
        path = ep["path"]

        func_name = path.strip("/").replace("/", "_") or "root"

        lines += [
            f"@app.{method}('{path}')",
            f"def {func_name}():",
            f"    return {{'message': 'mock response for {path}'}}",
            ""
        ]

    return "\n".join(lines)
