from src.core.exceptions import ConflictException, NotFoundException


class UserNotFoundException(NotFoundException):
    def __init__(self) -> None:
        super().__init__("User not found")


class UserAlreadyExistsException(ConflictException):
    def __init__(self) -> None:
        super().__init__("User with this email already exists")
