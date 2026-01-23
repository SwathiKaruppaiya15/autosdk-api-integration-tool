# test_sdk.py

from generated_sdk import APIClient


# Your mock server is running here
BASE_URL = "http://127.0.0.1:9000"

client = APIClient(base_url=BASE_URL)

# Call the generated method
response = client.get_users()

print("SDK Response:")
print(response)


