try:
    import pymysql  # type: ignore

    pymysql.install_as_MySQLdb()
except Exception:
    # PyMySQL not installed; migrations will prompt to install mysqlclient or pymysql
    pass

